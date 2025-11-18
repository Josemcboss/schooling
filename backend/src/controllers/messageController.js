const { Message, User, Session } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');
const { emitToUser, emitToConversation } = require('../socket');
const multer = require('multer');
const path = require('path');

class MessageController {
  /**
   * POST /api/messages - Send a new message
   */
  async sendMessage(req, res) {
    try {
      const user = req.user;
      const { receiverId, sessionId, content, messageType = 'text', attachments = [] } = req.body;

      // Verify session exists if sessionId provided
      if (sessionId) {
        const session = await Session.findByPk(sessionId);
        if (!session) {
          return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
        }
      }

      // Verify receiver exists
      const receiver = await User.findByPk(receiverId);
      if (!receiver) {
        return res.status(404).json({ success: false, message: 'Destinatario no encontrado' });
      }

      // Create message
      const message = await Message.create({
        senderId: user.userId,
        receiverId,
        sessionId,
        content,
        messageType,
        attachments,
        sentAt: new Date()
      });

      // Get sender info
      const sender = await User.findByPk(user.userId, {
        attributes: ['id', 'firstName', 'lastName', 'avatar']
      });

      const fullMessage = {
        ...message.toJSON(),
        sender: sender.toJSON(),
        receiver: { id: receiver.id, firstName: receiver.firstName, lastName: receiver.lastName }
      };

      // Emit via Socket.io if receiver is online
      emitToUser(receiverId, 'message:new', fullMessage);
      emitToUser(receiverId, 'message:notification', {
        messageId: message.id,
        senderId: user.userId,
        senderName: `${sender.firstName} ${sender.lastName}`,
        preview: content.substring(0, 50),
        timestamp: message.sentAt
      });

      logger.info('Message sent', { messageId: message.id, from: user.userId, to: receiverId });
      return res.status(201).json({ success: true, message: 'Mensaje enviado', data: fullMessage });
    } catch (err) {
      logger.error('Error in MessageController.sendMessage', err);
      return res.status(500).json({ success: false, message: 'Error enviando mensaje' });
    }
  }

  /**
   * GET /api/messages/conversations - Get user's conversations
   */
  async getConversations(req, res) {
    try {
      const user = req.user;
      const { page = 1, limit = 20 } = req.query;

      // Get all messages where user is sender or receiver
      const messages = await Message.findAll({
        where: {
          [Op.or]: [
            { senderId: user.userId },
            { receiverId: user.userId }
          ]
        },
        include: [
          { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
          { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'avatar'] }
        ],
        order: [['createdAt', 'DESC']]
      });

      // Group by conversation partner
      const conversationsMap = new Map();
      
      messages.forEach(msg => {
        const partnerId = msg.senderId === user.userId ? msg.receiverId : msg.senderId;
        const partner = msg.senderId === user.userId ? msg.receiver : msg.sender;
        
        if (!conversationsMap.has(partnerId)) {
          conversationsMap.set(partnerId, {
            partnerId,
            partner,
            lastMessage: msg,
            unreadCount: 0,
            messages: []
          });
        }
        
        const conv = conversationsMap.get(partnerId);
        conv.messages.push(msg);
        
        // Count unread messages
        if (msg.receiverId === user.userId && !msg.readAt) {
          conv.unreadCount++;
        }
      });

      const conversations = Array.from(conversationsMap.values())
        .sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

      const startIndex = (parseInt(page, 10) - 1) * parseInt(limit, 10);
      const paginatedConversations = conversations.slice(startIndex, startIndex + parseInt(limit, 10));

      return res.json({
        success: true,
        data: paginatedConversations,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: conversations.length,
          totalPages: Math.ceil(conversations.length / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in MessageController.getConversations', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo conversaciones' });
    }
  }

  /**
   * GET /api/messages/conversation/:userId - Get conversation with specific user
   */
  async getConversationWith(req, res) {
    try {
      const user = req.user;
      const { userId: otherUserId } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const { count, rows: messages } = await Message.findAndCountAll({
        where: {
          [Op.or]: [
            { senderId: user.userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: user.userId }
          ]
        },
        include: [
          { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
          { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'avatar'] }
        ],
        offset,
        limit: parseInt(limit, 10),
        order: [['createdAt', 'ASC']]
      });

      // Mark messages as delivered
      await Message.update(
        { deliveredAt: new Date() },
        {
          where: {
            senderId: otherUserId,
            receiverId: user.userId,
            deliveredAt: null
          }
        }
      );

      return res.json({
        success: true,
        data: messages,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit, 10))
        }
      });
    } catch (err) {
      logger.error('Error in MessageController.getConversationWith', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo conversación' });
    }
  }

  /**
   * PUT /api/messages/:id/read - Mark message as read
   */
  async markAsRead(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const message = await Message.findByPk(id, {
        include: [{ model: User, as: 'sender', attributes: ['id'] }]
      });

      if (!message) {
        return res.status(404).json({ success: false, message: 'Mensaje no encontrado' });
      }

      if (message.receiverId !== user.userId) {
        return res.status(403).json({ success: false, message: 'No autorizado' });
      }

      if (message.readAt) {
        return res.json({ success: true, message: 'Mensaje ya leído', data: message });
      }

      await message.update({ readAt: new Date() });

      // Notify sender via Socket.io
      emitToUser(message.senderId, 'message:read:receipt', {
        messageId: message.id,
        readBy: user.userId,
        readAt: message.readAt
      });

      logger.info('Message marked as read', { messageId: id });
      return res.json({ success: true, message: 'Mensaje marcado como leído', data: message });
    } catch (err) {
      logger.error('Error in MessageController.markAsRead', err);
      return res.status(500).json({ success: false, message: 'Error marcando mensaje como leído' });
    }
  }

  /**
   * PUT /api/messages/conversation/:userId/read-all - Mark all messages as read
   */
  async markAllAsRead(req, res) {
    try {
      const user = req.user;
      const { userId: otherUserId } = req.params;

      const [updated] = await Message.update(
        { readAt: new Date() },
        {
          where: {
            senderId: otherUserId,
            receiverId: user.userId,
            readAt: null
          }
        }
      );

      logger.info('All messages marked as read', { userId: user.userId, otherUserId, count: updated });
      return res.json({ success: true, message: `${updated} mensajes marcados como leídos` });
    } catch (err) {
      logger.error('Error in MessageController.markAllAsRead', err);
      return res.status(500).json({ success: false, message: 'Error marcando mensajes como leídos' });
    }
  }

  /**
   * DELETE /api/messages/:id - Delete message
   */
  async deleteMessage(req, res) {
    try {
      const { id } = req.params;
      const user = req.user;

      const message = await Message.findByPk(id);

      if (!message) {
        return res.status(404).json({ success: false, message: 'Mensaje no encontrado' });
      }

      // Only sender can delete
      if (message.senderId !== user.userId && user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'No autorizado' });
      }

      await message.destroy();

      logger.info('Message deleted', { messageId: id });
      return res.json({ success: true, message: 'Mensaje eliminado' });
    } catch (err) {
      logger.error('Error in MessageController.deleteMessage', err);
      return res.status(500).json({ success: false, message: 'Error eliminando mensaje' });
    }
  }

  /**
   * POST /api/messages/upload - Upload file attachment
   */
  async uploadAttachment(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Archivo requerido' });
      }

      const filePath = req.file.path.replace(/\\/g, '/');
      const fileUrl = `/uploads/messages/${req.file.filename}`;

      logger.info('File uploaded', { filename: req.file.filename, size: req.file.size });
      return res.json({
        success: true,
        message: 'Archivo subido exitosamente',
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: filePath,
          url: fileUrl,
          size: req.file.size,
          mimetype: req.file.mimetype
        }
      });
    } catch (err) {
      logger.error('Error in MessageController.uploadAttachment', err);
      return res.status(500).json({ success: false, message: 'Error subiendo archivo' });
    }
  }

  /**
   * GET /api/messages/unread/count - Get unread message count
   */
  async getUnreadCount(req, res) {
    try {
      const user = req.user;

      const count = await Message.count({
        where: {
          receiverId: user.userId,
          readAt: null
        }
      });

      return res.json({ success: true, data: { unreadCount: count } });
    } catch (err) {
      logger.error('Error in MessageController.getUnreadCount', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo conteo' });
    }
  }

  /**
   * GET /api/messages/session/:sessionId - Get messages for a session
   */
  async getSessionMessages(req, res) {
    try {
      const { sessionId } = req.params;
      const user = req.user;

      // Verify user is part of the session
      const session = await Session.findByPk(sessionId);
      if (!session) {
        return res.status(404).json({ success: false, message: 'Sesión no encontrada' });
      }

      const messages = await Message.findAll({
        where: { sessionId },
        include: [
          { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'avatar'] },
          { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'avatar'] }
        ],
        order: [['createdAt', 'ASC']]
      });

      return res.json({ success: true, data: messages });
    } catch (err) {
      logger.error('Error in MessageController.getSessionMessages', err);
      return res.status(500).json({ success: false, message: 'Error obteniendo mensajes' });
    }
  }
}

module.exports = new MessageController();
