/**
 * Chat Socket.io Event Handlers
 * Maneja eventos en tiempo real para chat
 */

const logger = require('../utils/logger');

// Almacenamiento de usuarios conectados
const connectedUsers = new Map(); // userId -> socketId

class ChatSocket {
  /**
   * Inicializa los event handlers de Socket.io
   */
  static initialize(io) {
    io.on('connection', (socket) => {
      logger.info(`🔌 Socket conectado: ${socket.id}`);

      /**
       * Evento: Usuario se conecta
       * Registra el usuario como conectado
       */
      socket.on('user-connect', (userId) => {
        connectedUsers.set(userId, socket.id);
        socket.userId = userId;
        socket.join(`user-${userId}`);
        
        logger.info(`✅ Usuario conectado: ${userId} (socket: ${socket.id})`);
        
        // Notificar a otros que este usuario está online
        socket.broadcast.emit('user-online', { userId, socketId: socket.id });
      });

      /**
       * Evento: Usuario envía mensaje
       * Transmite mensaje en tiempo real al receptor
       */
      socket.on('send-message', (data) => {
        try {
          const { receiverId, content, messageId, timestamp, sender } = data;

          logger.info(`💬 Mensaje de ${socket.userId} a ${receiverId}: ${messageId}`);

          // Enviar al receptor específico
          const receiverSocketId = connectedUsers.get(receiverId);
          if (receiverSocketId) {
            io.to(`user-${receiverId}`).emit('message-received', {
              messageId,
              senderId: socket.userId,
              sender,
              content,
              timestamp,
              isRead: false
            });
            
            logger.info(`📨 Mensaje entregado a ${receiverId}`);
          } else {
            logger.info(`📦 Receptor offline: ${receiverId} (será notificado al conectarse)`);
          }

          // Confirmación de envío al remitente
          socket.emit('message-sent', {
            messageId,
            timestamp,
            status: 'sent'
          });
        } catch (error) {
          logger.error('❌ Error al enviar mensaje:', error.message);
          socket.emit('send-message-error', {
            error: error.message
          });
        }
      });

      /**
       * Evento: Usuario está escribiendo
       * Notifica al receptor que el usuario está escribiendo
       */
      socket.on('user-typing', (data) => {
        const { receiverId } = data;
        const receiverSocketId = connectedUsers.get(receiverId);

        if (receiverSocketId) {
          io.to(`user-${receiverId}`).emit('user-typing-indicator', {
            userId: socket.userId,
            isTyping: true
          });
          
          logger.debug(`⌨️  ${socket.userId} escribiendo para ${receiverId}`);
        }
      });

      /**
       * Evento: Usuario dejó de escribir
       */
      socket.on('user-stopped-typing', (data) => {
        const { receiverId } = data;
        const receiverSocketId = connectedUsers.get(receiverId);

        if (receiverSocketId) {
          io.to(`user-${receiverId}`).emit('user-typing-indicator', {
            userId: socket.userId,
            isTyping: false
          });
        }
      });

      /**
       * Evento: Marcar mensaje como leído
       * Notifica al remitente que el mensaje fue leído
       */
      socket.on('message-read', (data) => {
        try {
          const { messageId, receiverId, senderId } = data;

          const senderSocketId = connectedUsers.get(senderId);
          if (senderSocketId) {
            io.to(`user-${senderId}`).emit('message-read-receipt', {
              messageId,
              readBy: socket.userId,
              readAt: new Date()
            });
            
            logger.info(`👁️  Mensaje ${messageId} leído`);
          }
        } catch (error) {
          logger.error('❌ Error al marcar mensaje como leído:', error.message);
        }
      });

      /**
       * Evento: Usuario se desconecta
       */
      socket.on('disconnect', () => {
        if (socket.userId) {
          connectedUsers.delete(socket.userId);
          logger.info(`🔌 Usuario desconectado: ${socket.userId}`);
          
          // Notificar a otros que este usuario está offline
          socket.broadcast.emit('user-offline', {
            userId: socket.userId,
            lastSeen: new Date()
          });
        }
      });

      /**
       * Evento: Usuario solicita estado de conexión de otro usuario
       */
      socket.on('check-user-status', (data) => {
        const { userId } = data;
        const isOnline = connectedUsers.has(userId);

        socket.emit('user-status', {
          userId,
          isOnline,
          socketId: isOnline ? connectedUsers.get(userId) : null
        });

        logger.debug(`🔍 Estado consultado - ${userId}: ${isOnline ? 'online' : 'offline'}`);
      });

      /**
       * Evento: Notificación de reacción a mensaje
       */
      socket.on('message-reaction', (data) => {
        try {
          const { messageId, receiverId, reaction } = data;

          const receiverSocketId = connectedUsers.get(receiverId);
          if (receiverSocketId) {
            io.to(`user-${receiverId}`).emit('message-reaction-update', {
              messageId,
              userId: socket.userId,
              reaction,
              timestamp: new Date()
            });
            
            logger.info(`😊 Reacción ${reaction} en mensaje ${messageId}`);
          }
        } catch (error) {
          logger.error('❌ Error con reacción:', error.message);
        }
      });

      /**
       * Evento: Error de conexión
       */
      socket.on('error', (error) => {
        logger.error(`❌ Error en socket ${socket.id}:`, error);
      });
    });

    logger.info('✅ Socket.io inicializado con manejadores de chat');
  }

  /**
   * Obtener estado de usuario (online/offline)
   */
  static isUserOnline(userId) {
    return connectedUsers.has(userId);
  }

  /**
   * Obtener ID de socket de un usuario
   */
  static getUserSocketId(userId) {
    return connectedUsers.get(userId);
  }

  /**
   * Obtener lista de usuarios online
   */
  static getOnlineUsers() {
    return Array.from(connectedUsers.keys());
  }
}

module.exports = ChatSocket;
