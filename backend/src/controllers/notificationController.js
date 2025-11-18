/**
 * Notification Controller
 * Manejo de notificaciones del sistema con soporte para:
 * - Tipos: system, email, push, session, payment, message, assignment, rating
 * - Lectura individual y batch
 * - Socket.io real-time delivery
 */

const { Notification, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Get all notifications for current user
 * GET /api/notifications
 */
exports.getNotifications = async (req, res) => {
  try {
    const { read, type, limit = 50, offset = 0 } = req.query;
    
    // Verificar que el usuario esté autenticado
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado',
        code: 'AUTH_001'
      });
    }
    
    const userId = req.user.id;
    const whereClause = { userId };

    // Filtrar por estado de lectura
    if (read !== undefined) {
      whereClause.isRead = read === 'true';
    }

    // Filtrar por tipo
    if (type) {
      whereClause.type = type;
    }

    const notifications = await Notification.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    res.json({
      success: true,
      data: notifications.rows,
      total: notifications.count,
      page: Math.floor(offset / limit) + 1,
      pages: Math.ceil(notifications.count / limit)
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      code: 'NOTIFICATION_001'
    });
  }
};

/**
 * Get unread notification count
 * GET /api/notifications/unread/count
 */
exports.getUnreadCount = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado',
        code: 'AUTH_001'
      });
    }
    
    const userId = req.user.id;

    const count = await Notification.count({
      where: {
        userId,
        isRead: false
      }
    });

    res.json({
      success: true,
      data: { unreadCount: count }
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unread count',
      code: 'NOTIFICATION_002'
    });
  }
};

/**
 * Get single notification by ID
 * GET /api/notifications/:id
 */
exports.getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: { id, userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
        code: 'NOTIFICATION_003'
      });
    }

    res.json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notification',
      code: 'NOTIFICATION_004'
    });
  }
};

/**
 * Mark notification as read
 * PATCH /api/notifications/:id/read
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findOne({
      where: { id, userId }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
        code: 'NOTIFICATION_003'
      });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating notification',
      code: 'NOTIFICATION_005'
    });
  }
};

/**
 * Mark multiple notifications as read (batch)
 * PATCH /api/notifications/batch/read
 */
exports.markBatchAsRead = async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'notificationIds array is required',
        code: 'NOTIFICATION_006'
      });
    }

    const updated = await Notification.update(
      {
        isRead: true,
        readAt: new Date()
      },
      {
        where: {
          id: {
            [Op.in]: notificationIds
          },
          userId
        }
      }
    );

    res.json({
      success: true,
      data: {
        updated: updated[0],
        total: notificationIds.length
      }
    });
  } catch (error) {
    console.error('Error batch marking notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating notifications',
      code: 'NOTIFICATION_007'
    });
  }
};

/**
 * Mark all notifications as read
 * PATCH /api/notifications/mark-all-read
 */
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const updated = await Notification.update(
      {
        isRead: true,
        readAt: new Date()
      },
      {
        where: {
          userId,
          isRead: false
        }
      }
    );

    res.json({
      success: true,
      data: {
        updated: updated[0],
        message: 'All notifications marked as read'
      }
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating notifications',
      code: 'NOTIFICATION_008'
    });
  }
};

/**
 * Delete notification
 * DELETE /api/notifications/:id
 */
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const deleted = await Notification.destroy({
      where: { id, userId }
    });

    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
        code: 'NOTIFICATION_003'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting notification',
      code: 'NOTIFICATION_009'
    });
  }
};

/**
 * Delete multiple notifications (batch)
 * DELETE /api/notifications/batch/delete
 */
exports.deleteBatch = async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;

    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'notificationIds array is required',
        code: 'NOTIFICATION_010'
      });
    }

    const deleted = await Notification.destroy({
      where: {
        id: {
          [Op.in]: notificationIds
        },
        userId
      }
    });

    res.json({
      success: true,
      data: {
        deleted,
        total: notificationIds.length
      }
    });
  } catch (error) {
    console.error('Error batch deleting notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting notifications',
      code: 'NOTIFICATION_011'
    });
  }
};

/**
 * Clear all notifications for user
 * DELETE /api/notifications/clear-all
 */
exports.clearAll = async (req, res) => {
  try {
    const userId = req.user.id;

    const deleted = await Notification.destroy({
      where: { userId }
    });

    res.json({
      success: true,
      data: {
        deleted,
        message: 'All notifications cleared'
      }
    });
  } catch (error) {
    console.error('Error clearing all notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing notifications',
      code: 'NOTIFICATION_012'
    });
  }
};

/**
 * Create notification (internal use - admin/system)
 * POST /api/notifications (admin only)
 */
exports.createNotification = async (req, res) => {
  try {
    const { userId, type, title, message, data = {}, deliveryMethods = ['system'] } = req.body;

    // Validation
    if (!userId || !type || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'userId, type, title, and message are required',
        code: 'NOTIFICATION_013'
      });
    }

    const validTypes = ['session', 'payment', 'message', 'assignment', 'rating', 'report', 'reminder', 'system', 'promotion', 'alert'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification type',
        code: 'NOTIFICATION_014'
      });
    }

    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
      deliveryMethods
    });

    res.status(201).json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating notification',
      code: 'NOTIFICATION_015'
    });
  }
};

/**
 * Helper: Send notification and emit via Socket.io
 * Used internally by other controllers
 */
exports.sendNotification = async (userId, notificationData, io = null) => {
  try {
    const {
      type = 'system',
      title,
      message,
      data = {},
      deliveryMethods = ['system'],
      relatedId = null
    } = notificationData;

    // Create notification in database
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
      deliveryMethods,
      relatedId
    });

    // Emit via Socket.io if available
    if (io) {
      io.to(`user:${userId}`).emit('notification-received', {
        id: notification.id,
        type,
        title,
        message,
        data,
        createdAt: notification.createdAt
      });
    }

    return notification;
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

/**
 * Get notification statistics
 * GET /api/notifications/stats
 */
exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = {
      total: await Notification.count({ where: { userId } }),
      unread: await Notification.count({ where: { userId, isRead: false } }),
      byType: {},
      byDeliveryMethod: {}
    };

    // Count by type
    const byType = await Notification.findAll({
      where: { userId },
      attributes: [
        'type',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['type'],
      raw: true
    });

    byType.forEach(row => {
      stats.byType[row.type] = parseInt(row.count);
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting notification stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      code: 'NOTIFICATION_016'
    });
  }
};
