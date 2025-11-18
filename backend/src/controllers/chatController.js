/**
 * ChatController
 * Maneja operaciones de chat y mensajes
 */

const { Message, Conversation, User } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

class ChatController {
  /**
   * GET /api/chat/conversations
   * Obtener conversaciones del usuario autenticado
   */
  async getConversations(req, res) {
    try {
      const userId = req.user.id;

      const conversations = await Conversation.findAll({
        where: {
          [Op.or]: [
            { userId1: userId },
            { userId2: userId }
          ]
        },
        include: [
          {
            model: User,
            as: 'user1',
            attributes: ['id', 'firstName', 'lastName', 'profilePicture']
          },
          {
            model: User,
            as: 'user2',
            attributes: ['id', 'firstName', 'lastName', 'profilePicture']
          }
        ],
        order: [['lastMessageTime', 'DESC']],
        limit: 50
      });

      // Formatear respuesta
      const formattedConversations = conversations.map(conv => ({
        id: conv.id,
        otherUser: userId === conv.userId1 ? conv.user2 : conv.user1,
        lastMessage: conv.lastMessage,
        lastMessageTime: conv.lastMessageTime,
        unreadCount: userId === conv.userId1 ? conv.unreadCount1 : conv.unreadCount2
      }));

      return res.json({
        success: true,
        data: formattedConversations
      });
    } catch (error) {
      logger.error('Error in ChatController.getConversations', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener conversaciones'
      });
    }
  }

  /**
   * GET /api/chat/messages/:userId
   * Obtener historial de mensajes con un usuario específico
   */
  async getMessages(req, res) {
    try {
      const { userId } = req.params;
      const authenticatedUserId = req.user.id;
      const { limit = 50, offset = 0 } = req.query;

      // Buscar o crear conversación
      let conversation = await Conversation.findOne({
        where: {
          [Op.or]: [
            {
              [Op.and]: [
                { userId1: authenticatedUserId },
                { userId2: userId }
              ]
            },
            {
              [Op.and]: [
                { userId1: userId },
                { userId2: authenticatedUserId }
              ]
            }
          ]
        }
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversación no encontrada'
        });
      }

      // Obtener mensajes
      const messages = await Message.findAll({
        where: {
          conversationId: conversation.id
        },
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'firstName', 'lastName', 'profilePicture']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      // Marcar como leídos
      await Message.update(
        { isRead: true, readAt: new Date() },
        {
          where: {
            conversationId: conversation.id,
            senderId: userId,
            isRead: false
          }
        }
      );

      return res.json({
        success: true,
        data: messages.reverse()
      });
    } catch (error) {
      logger.error('Error in ChatController.getMessages', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener mensajes'
      });
    }
  }

  /**
   * POST /api/chat/messages
   * Enviar un mensaje
   */
  async sendMessage(req, res) {
    try {
      const senderId = req.user.id;
      const { receiverId, content, fileUrl, fileName, fileSize, fileMimeType } = req.body;

      // Validaciones
      if (!receiverId) {
        return res.status(400).json({
          success: false,
          message: 'receiverId es requerido'
        });
      }

      if (!content || content.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'El contenido del mensaje es requerido'
        });
      }

      // Verificar que no sea el mismo usuario
      if (senderId === receiverId) {
        return res.status(400).json({
          success: false,
          message: 'No puedes enviarte mensajes a ti mismo'
        });
      }

      // Buscar o crear conversación
      let conversation = await Conversation.findOne({
        where: {
          [Op.or]: [
            {
              [Op.and]: [
                { userId1: senderId },
                { userId2: receiverId }
              ]
            },
            {
              [Op.and]: [
                { userId1: receiverId },
                { userId2: senderId }
              ]
            }
          ]
        }
      });

      if (!conversation) {
        conversation = await Conversation.create({
          userId1: senderId,
          userId2: receiverId
        });
      }

      // Crear mensaje
      const message = await Message.create({
        conversationId: conversation.id,
        senderId,
        content: content.trim(),
        fileUrl,
        fileName,
        fileSize,
        fileMimeType,
        type: fileUrl ? 'file' : 'text'
      });

      // Actualizar última información de conversación
      const unreadCount = conversation.userId1 === senderId ? 
        conversation.unreadCount2 + 1 : 
        conversation.unreadCount1 + 1;

      await conversation.update({
        lastMessage: content.substring(0, 100),
        lastMessageTime: new Date(),
        lastMessageSenderId: senderId,
        ...(conversation.userId1 === senderId ? 
          { unreadCount2: unreadCount } : 
          { unreadCount1: unreadCount })
      });

      // Obtener mensaje con sender info
      const messageWithSender = await Message.findByPk(message.id, {
        include: [
          {
            model: User,
            as: 'sender',
            attributes: ['id', 'firstName', 'lastName', 'profilePicture']
          }
        ]
      });

      return res.status(201).json({
        success: true,
        message: 'Mensaje enviado',
        data: messageWithSender
      });
    } catch (error) {
      logger.error('Error in ChatController.sendMessage', error);
      return res.status(500).json({
        success: false,
        message: 'Error al enviar mensaje'
      });
    }
  }

  /**
   * POST /api/chat/upload
   * Subir archivo (máx 5MB)
   */
  async uploadFile(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No se subió archivo'
        });
      }

      const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

      if (req.file.size > MAX_FILE_SIZE) {
        return res.status(413).json({
          success: false,
          message: 'El archivo excede el límite de 5MB'
        });
      }

      // Aquí normalmente guardarías en S3/Azure Storage
      // Por ahora retornamos info del archivo
      const fileInfo = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: `/uploads/chat/${req.file.filename}`
      };

      logger.info('File uploaded successfully', { file: fileInfo });

      return res.json({
        success: true,
        message: 'Archivo subido correctamente',
        data: fileInfo
      });
    } catch (error) {
      logger.error('Error in ChatController.uploadFile', error);
      return res.status(500).json({
        success: false,
        message: 'Error al subir archivo'
      });
    }
  }

  /**
   * PUT /api/chat/messages/:id/read
   * Marcar un mensaje como leído
   */
  async markMessageAsRead(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const message = await Message.findByPk(id);

      if (!message) {
        return res.status(404).json({
          success: false,
          message: 'Mensaje no encontrado'
        });
      }

      // Verificar que el usuario sea el receptor
      const conversation = await Conversation.findByPk(message.conversationId);
      const isReceiver = 
        (conversation.userId1 === userId && message.senderId === conversation.userId2) ||
        (conversation.userId2 === userId && message.senderId === conversation.userId1);

      if (!isReceiver) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permisos para marcar este mensaje'
        });
      }

      await message.update({
        isRead: true,
        readAt: new Date()
      });

      return res.json({
        success: true,
        message: 'Mensaje marcado como leído',
        data: message
      });
    } catch (error) {
      logger.error('Error in ChatController.markMessageAsRead', error);
      return res.status(500).json({
        success: false,
        message: 'Error al marcar mensaje como leído'
      });
    }
  }

  /**
   * DELETE /api/chat/messages/:id
   * Eliminar mensaje (soft delete)
   */
  async deleteMessage(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const message = await Message.findByPk(id);

      if (!message) {
        return res.status(404).json({
          success: false,
          message: 'Mensaje no encontrado'
        });
      }

      // Solo el emisor puede eliminar
      if (message.senderId !== userId) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permisos para eliminar este mensaje'
        });
      }

      await message.destroy();

      return res.json({
        success: true,
        message: 'Mensaje eliminado'
      });
    } catch (error) {
      logger.error('Error in ChatController.deleteMessage', error);
      return res.status(500).json({
        success: false,
        message: 'Error al eliminar mensaje'
      });
    }
  }
}

module.exports = new ChatController();
