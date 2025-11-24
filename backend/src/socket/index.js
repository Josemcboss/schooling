const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const logger = require('../utils/logger');
const { Message, User } = require('../models');
const { initializeNotificationHandlers } = require('./notificationSocket');

let io;

// Store active users
const activeUsers = new Map();

// Initialize Socket.io
const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: config.cors.origin.split(','),
      credentials: config.cors.credentials,
      methods: ['GET', 'POST']
    },
    pingTimeout: 60000,
    pingInterval: 25000,
    maxHttpBufferSize: 5e6 // 5MB for file uploads
  });

  // Authentication middleware for Socket.io
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: Token not provided'));
      }

      const decoded = jwt.verify(token, config.jwt.secret);
      socket.userId = decoded.userId;
      socket.userEmail = decoded.email;
      socket.userRole = decoded.role;
      
      logger.info('Socket authenticated', { userId: decoded.userId, socketId: socket.id });
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection events
  io.on('connection', (socket) => {
    logger.info(`User connected: ${socket.userId} (${socket.id})`);

    // Track active user
    activeUsers.set(socket.userId, {
      socketId: socket.id,
      userId: socket.userId,
      email: socket.userEmail,
      role: socket.userRole,
      connectedAt: new Date()
    });

    // Join personal room
    socket.join(`user:${socket.userId}`);

    // Broadcast online status
    socket.broadcast.emit('user:online', {
      userId: socket.userId,
      timestamp: new Date()
    });

    // Send connection confirmation
    socket.emit('connected', {
      message: 'Connected successfully',
      userId: socket.userId,
      socketId: socket.id,
      activeUsers: activeUsers.size
    });

    // Join conversation room
    socket.on('conversation:join', async (conversationId) => {
      try {
        socket.join(`conversation:${conversationId}`);
        logger.info(`User ${socket.userId} joined conversation: ${conversationId}`);
        
        // Notify others in conversation
        socket.to(`conversation:${conversationId}`).emit('user:joined', {
          userId: socket.userId,
          conversationId,
          timestamp: new Date()
        });

        // Mark messages as delivered
        await Message.update(
          { deliveredAt: new Date() },
          {
            where: {
              conversationId,
              receiverId: socket.userId,
              deliveredAt: null
            }
          }
        );
      } catch (error) {
        logger.error('Error joining conversation', error);
        socket.emit('error', { message: 'Failed to join conversation' });
      }
    });

    // Leave conversation room
    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      logger.info(`User ${socket.userId} left conversation: ${conversationId}`);
      
      socket.to(`conversation:${conversationId}`).emit('user:left', {
        userId: socket.userId,
        conversationId,
        timestamp: new Date()
      });
    });

    // Send message (will be saved via REST API, this is for real-time delivery)
    socket.on('message:send', async (data) => {
      try {
        const { conversationId, receiverId, content, messageType = 'text', attachments = [] } = data;

        const messageData = {
          conversationId,
          senderId: socket.userId,
          receiverId,
          content,
          messageType,
          attachments,
          sentAt: new Date(),
          deliveredAt: null,
          readAt: null
        };

        // Save message to database
        const message = await Message.create(messageData);

        // Include sender info
        const sender = await User.findByPk(socket.userId, {
          attributes: ['id', 'firstName', 'lastName', 'avatar']
        });

        const fullMessage = {
          ...message.toJSON(),
          sender: sender.toJSON()
        };

        // Emit to conversation room
        io.to(`conversation:${conversationId}`).emit('message:new', fullMessage);

        // Send to receiver's personal room if online
        io.to(`user:${receiverId}`).emit('message:notification', {
          messageId: message.id,
          conversationId,
          senderId: socket.userId,
          senderName: `${sender.firstName} ${sender.lastName}`,
          preview: content.substring(0, 50),
          timestamp: message.sentAt
        });

        logger.info('Message sent via socket', { messageId: message.id, conversationId });
      } catch (error) {
        logger.error('Error sending message via socket', error);
        socket.emit('message:error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing:start', (data) => {
      const { conversationId, receiverId } = data;
      
      socket.to(`conversation:${conversationId}`).emit('typing:user', {
        userId: socket.userId,
        conversationId,
        isTyping: true
      });

      if (receiverId) {
        io.to(`user:${receiverId}`).emit('typing:user', {
          userId: socket.userId,
          conversationId,
          isTyping: true
        });
      }
    });

    socket.on('typing:stop', (data) => {
      const { conversationId, receiverId } = data;
      
      socket.to(`conversation:${conversationId}`).emit('typing:user', {
        userId: socket.userId,
        conversationId,
        isTyping: false
      });

      if (receiverId) {
        io.to(`user:${receiverId}`).emit('typing:user', {
          userId: socket.userId,
          conversationId,
          isTyping: false
        });
      }
    });

    // Mark message as read
    socket.on('message:read', async (data) => {
      try {
        const { messageId, conversationId } = data;

        await Message.update(
          { readAt: new Date() },
          {
            where: {
              id: messageId,
              receiverId: socket.userId,
              readAt: null
            }
          }
        );

        // Notify sender
        const message = await Message.findByPk(messageId);
        if (message) {
          io.to(`user:${message.senderId}`).emit('message:read:receipt', {
            messageId,
            conversationId,
            readBy: socket.userId,
            readAt: new Date()
          });
        }

        logger.info('Message marked as read', { messageId });
      } catch (error) {
        logger.error('Error marking message as read', error);
      }
    });

    // Mark all messages in conversation as read
    socket.on('conversation:read:all', async (conversationId) => {
      try {
        const updated = await Message.update(
          { readAt: new Date() },
          {
            where: {
              conversationId,
              receiverId: socket.userId,
              readAt: null
            }
          }
        );

        logger.info('All messages marked as read', { conversationId, count: updated[0] });
      } catch (error) {
        logger.error('Error marking all messages as read', error);
      }
    });

    // Video call signaling
    socket.on('call:offer', (data) => {
      const { receiverId, offer, conversationId } = data;
      
      io.to(`user:${receiverId}`).emit('call:incoming', {
        callerId: socket.userId,
        offer,
        conversationId,
        timestamp: new Date()
      });
    });

    socket.on('call:answer', (data) => {
      const { callerId, answer } = data;
      
      io.to(`user:${callerId}`).emit('call:answered', {
        answer,
        answererId: socket.userId
      });
    });

    socket.on('call:ice-candidate', (data) => {
      const { receiverId, candidate } = data;
      
      io.to(`user:${receiverId}`).emit('call:ice-candidate', {
        candidate,
        senderId: socket.userId
      });
    });

    socket.on('call:end', (data) => {
      const { receiverId } = data;
      
      io.to(`user:${receiverId}`).emit('call:ended', {
        endedBy: socket.userId,
        timestamp: new Date()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.userId} (${socket.id})`);
      
      // Remove from active users
      activeUsers.delete(socket.userId);

      // Broadcast offline status
      socket.broadcast.emit('user:offline', {
        userId: socket.userId,
        timestamp: new Date()
      });
    });

    // Error handling
    socket.on('error', (error) => {
      logger.error('Socket error', { userId: socket.userId, error: error.message });
    });

    // Inicializar handlers de notificaciones para este socket
    initializeNotificationHandlers(io, socket);
  });

  logger.info('Socket.io initialized successfully');
  
  // Note: Chat handlers are already initialized in the connection event above
  // ChatSocket.initialize(io) was causing duplicate handlers and undefined values
  
  // Inicializar handlers de notificaciones en tiempo real
  // Los handlers se instancian para cada conexión nueva
  // dentro del evento 'connection' del io.on
  
  return io;
};

// Get io instance
const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

// Emit to specific user
const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

// Emit to specific conversation
const emitToConversation = (conversationId, event, data) => {
  if (io) {
    io.to(`conversation:${conversationId}`).emit(event, data);
  }
};

// Emit to all connected users
const emitToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

// Get active users
const getActiveUsers = () => {
  return Array.from(activeUsers.values());
};

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  emitToConversation,
  emitToAll,
  getActiveUsers
};
