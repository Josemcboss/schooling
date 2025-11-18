/**
 * Notification Socket Handlers
 * Manejo de eventos de notificaciones en tiempo real con Socket.io
 */

const { Notification } = require('../models');

/**
 * Inicializar handlers de notificaciones
 */
const initializeNotificationHandlers = (io, socket) => {
  const userId = socket.user?.id;

  if (!userId) {
    console.warn('Socket connection without user context');
    return;
  }

  /**
   * Evento: notification-read
   * Usuario marca una notificación como leída
   */
  socket.on('notification-read', async (data) => {
    try {
      const { notificationId } = data;

      if (!notificationId) {
        socket.emit('notification-error', {
          message: 'notificationId is required',
          code: 'NOTIFICATION_READ_001'
        });
        return;
      }

      const notification = await Notification.findOne({
        where: { id: notificationId, userId }
      });

      if (!notification) {
        socket.emit('notification-error', {
          message: 'Notification not found',
          code: 'NOTIFICATION_READ_002'
        });
        return;
      }

      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();

      // Emitir confirmación de lectura
      io.to(`user:${userId}`).emit('notification-marked-read', {
        notificationId,
        readAt: notification.readAt
      });

      // Actualizar contador de notificaciones sin leer
      const unreadCount = await Notification.count({
        where: { userId, isRead: false }
      });

      io.to(`user:${userId}`).emit('unread-count-updated', {
        unreadCount
      });
    } catch (error) {
      console.error('Error handling notification-read event:', error);
      socket.emit('notification-error', {
        message: 'Error marking notification as read',
        code: 'NOTIFICATION_READ_003'
      });
    }
  });

  /**
   * Evento: notification-read-batch
   * Marcar múltiples notificaciones como leídas
   */
  socket.on('notification-read-batch', async (data) => {
    try {
      const { notificationIds } = data;

      if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
        socket.emit('notification-error', {
          message: 'notificationIds array is required',
          code: 'NOTIFICATION_BATCH_001'
        });
        return;
      }

      const updated = await Notification.update(
        {
          isRead: true,
          readAt: new Date()
        },
        {
          where: {
            id: notificationIds,
            userId
          }
        }
      );

      // Emitir confirmación de lectura batch
      io.to(`user:${userId}`).emit('notification-batch-marked-read', {
        count: updated[0],
        notificationIds
      });

      // Actualizar contador
      const unreadCount = await Notification.count({
        where: { userId, isRead: false }
      });

      io.to(`user:${userId}`).emit('unread-count-updated', {
        unreadCount
      });
    } catch (error) {
      console.error('Error handling notification-read-batch event:', error);
      socket.emit('notification-error', {
        message: 'Error batch reading notifications',
        code: 'NOTIFICATION_BATCH_002'
      });
    }
  });

  /**
   * Evento: notification-deleted
   * Notificación eliminada por usuario
   */
  socket.on('notification-deleted', async (data) => {
    try {
      const { notificationId } = data;

      if (!notificationId) {
        socket.emit('notification-error', {
          message: 'notificationId is required',
          code: 'NOTIFICATION_DELETE_001'
        });
        return;
      }

      const deleted = await Notification.destroy({
        where: { id: notificationId, userId }
      });

      if (deleted === 0) {
        socket.emit('notification-error', {
          message: 'Notification not found',
          code: 'NOTIFICATION_DELETE_002'
        });
        return;
      }

      // Emitir confirmación de eliminación
      io.to(`user:${userId}`).emit('notification-removed', {
        notificationId
      });
    } catch (error) {
      console.error('Error handling notification-deleted event:', error);
      socket.emit('notification-error', {
        message: 'Error deleting notification',
        code: 'NOTIFICATION_DELETE_003'
      });
    }
  });

  /**
   * Evento: notification-delete-batch
   * Eliminar múltiples notificaciones
   */
  socket.on('notification-delete-batch', async (data) => {
    try {
      const { notificationIds } = data;

      if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
        socket.emit('notification-error', {
          message: 'notificationIds array is required',
          code: 'NOTIFICATION_DELETE_BATCH_001'
        });
        return;
      }

      const deleted = await Notification.destroy({
        where: {
          id: notificationIds,
          userId
        }
      });

      // Emitir confirmación de eliminación batch
      io.to(`user:${userId}`).emit('notification-batch-removed', {
        count: deleted,
        notificationIds
      });
    } catch (error) {
      console.error('Error handling notification-delete-batch event:', error);
      socket.emit('notification-error', {
        message: 'Error batch deleting notifications',
        code: 'NOTIFICATION_DELETE_BATCH_002'
      });
    }
  });

  /**
   * Evento: request-notification-list
   * Solicitar lista actualizada de notificaciones
   */
  socket.on('request-notification-list', async (data) => {
    try {
      const { limit = 20, offset = 0, unreadOnly = false } = data;

      const whereClause = { userId };
      if (unreadOnly) {
        whereClause.isRead = false;
      }

      const notifications = await Notification.findAndCountAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      socket.emit('notification-list', {
        notifications: notifications.rows,
        total: notifications.count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
    } catch (error) {
      console.error('Error handling request-notification-list event:', error);
      socket.emit('notification-error', {
        message: 'Error fetching notifications',
        code: 'NOTIFICATION_LIST_001'
      });
    }
  });

  /**
   * Evento: request-unread-count
   * Solicitar contador de notificaciones sin leer
   */
  socket.on('request-unread-count', async () => {
    try {
      const unreadCount = await Notification.count({
        where: { userId, isRead: false }
      });

      socket.emit('unread-count-updated', {
        unreadCount
      });
    } catch (error) {
      console.error('Error handling request-unread-count event:', error);
      socket.emit('notification-error', {
        message: 'Error fetching unread count',
        code: 'NOTIFICATION_COUNT_001'
      });
    }
  });
};

/**
 * Enviar notificación a usuario específico via Socket.io
 * Llamado desde otros controllers
 */
const sendNotificationToUser = (io, userId, notificationData) => {
  try {
    const {
      id,
      type,
      title,
      message,
      data = {},
      createdAt
    } = notificationData;

    io.to(`user:${userId}`).emit('notification-received', {
      id,
      type,
      title,
      message,
      data,
      createdAt,
      timestamp: new Date()
    });

    // Actualizar contador de notificaciones sin leer
    io.to(`user:${userId}`).emit('unread-count-updated', {
      incrementBy: 1
    });
  } catch (error) {
    console.error('Error sending notification to user:', error);
  }
};

/**
 * Broadcast notificación a múltiples usuarios
 */
const broadcastNotification = (io, userIds, notificationData) => {
  try {
    userIds.forEach(userId => {
      sendNotificationToUser(io, userId, notificationData);
    });
  } catch (error) {
    console.error('Error broadcasting notification:', error);
  }
};

/**
 * Notificar sobre actualización de lista (para sincronización)
 */
const notifyListUpdate = (io, userId, updateType = 'refresh') => {
  try {
    io.to(`user:${userId}`).emit('notification-list-updated', {
      updateType,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error notifying list update:', error);
  }
};

module.exports = {
  initializeNotificationHandlers,
  sendNotificationToUser,
  broadcastNotification,
  notifyListUpdate
};
