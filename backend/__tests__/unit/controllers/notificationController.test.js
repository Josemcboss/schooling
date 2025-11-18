/**
 * Notification Controller Tests
 * Tests unitarios para notificationController.js
 */

const notificationController = require('../../../src/controllers/notificationController');
const { Notification, User } = require('../../../src/models');

// Mock de los modelos
jest.mock('../../../src/models', () => ({
  Notification: {
    findAndCountAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    count: jest.fn(),
    findAll: jest.fn()
  },
  User: {
    findByPk: jest.fn()
  }
}));

describe('Notification Controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      user: { id: 'user-123' },
      io: { to: jest.fn().mockReturnThis(), emit: jest.fn() },
      body: {},
      params: {},
      query: {}
    };

    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn()
    };

    next = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ===== GET ENDPOINTS =====
  describe('getNotifications', () => {
    it('should return notifications with default pagination', async () => {
      const mockNotifications = [
        { id: 'notif-1', type: 'session', title: 'Test 1' },
        { id: 'notif-2', type: 'payment', title: 'Test 2' }
      ];

      Notification.findAndCountAll.mockResolvedValue({
        rows: mockNotifications,
        count: 2
      });

      req.query = { limit: 50, offset: 0 };

      await notificationController.getNotifications(req, res);

      expect(Notification.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-123' }
        })
      );

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNotifications,
        total: 2,
        page: 1,
        pages: 1
      });
    });

    it('should filter by read status', async () => {
      req.query = { read: 'false', limit: 50, offset: 0 };

      Notification.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 0
      });

      await notificationController.getNotifications(req, res);

      expect(Notification.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isRead: false
          })
        })
      );
    });

    it('should filter by type', async () => {
      req.query = { type: 'session', limit: 50, offset: 0 };

      Notification.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 0
      });

      await notificationController.getNotifications(req, res);

      expect(Notification.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            type: 'session'
          })
        })
      );
    });

    it('should handle errors', async () => {
      Notification.findAndCountAll.mockRejectedValue(new Error('DB Error'));

      await notificationController.getNotifications(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          code: 'NOTIFICATION_001'
        })
      );
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count', async () => {
      Notification.count.mockResolvedValue(5);

      await notificationController.getUnreadCount(req, res);

      expect(Notification.count).toHaveBeenCalledWith({
        where: {
          userId: 'user-123',
          isRead: false
        }
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { unreadCount: 5 }
      });
    });

    it('should return 0 if no unread notifications', async () => {
      Notification.count.mockResolvedValue(0);

      await notificationController.getUnreadCount(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { unreadCount: 0 }
      });
    });
  });

  describe('getNotificationById', () => {
    it('should return notification by id', async () => {
      const mockNotification = {
        id: 'notif-1',
        userId: 'user-123',
        type: 'session',
        title: 'Test'
      };

      req.params = { id: 'notif-1' };

      Notification.findOne.mockResolvedValue(mockNotification);

      await notificationController.getNotificationById(req, res);

      expect(Notification.findOne).toHaveBeenCalledWith({
        where: { id: 'notif-1', userId: 'user-123' },
        include: expect.anything()
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNotification
      });
    });

    it('should return 404 if notification not found', async () => {
      req.params = { id: 'notif-999' };
      Notification.findOne.mockResolvedValue(null);

      await notificationController.getNotificationById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          code: 'NOTIFICATION_003'
        })
      );
    });
  });

  // ===== PATCH ENDPOINTS =====
  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const mockNotification = {
        id: 'notif-1',
        userId: 'user-123',
        isRead: false,
        save: jest.fn().mockResolvedValue(true)
      };

      req.params = { id: 'notif-1' };

      Notification.findOne.mockResolvedValue(mockNotification);

      await notificationController.markAsRead(req, res);

      expect(mockNotification.save).toHaveBeenCalled();
      expect(mockNotification.isRead).toBe(true);
      expect(mockNotification.readAt).toBeTruthy();

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNotification
      });
    });

    it('should return 404 if notification not found', async () => {
      req.params = { id: 'notif-999' };
      Notification.findOne.mockResolvedValue(null);

      await notificationController.markAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('markBatchAsRead', () => {
    it('should mark multiple notifications as read', async () => {
      req.body = {
        notificationIds: ['id1', 'id2', 'id3']
      };

      Notification.update.mockResolvedValue([3]);

      await notificationController.markBatchAsRead(req, res);

      expect(Notification.update).toHaveBeenCalledWith(
        expect.objectContaining({
          isRead: true
        }),
        expect.any(Object)
      );

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          updated: 3,
          total: 3
        }
      });
    });

    it('should validate notificationIds array', async () => {
      req.body = { notificationIds: [] };

      await notificationController.markBatchAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          code: 'NOTIFICATION_006'
        })
      );
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read for user', async () => {
      Notification.update.mockResolvedValue([10]);

      await notificationController.markAllAsRead(req, res);

      expect(Notification.update).toHaveBeenCalledWith(
        expect.objectContaining({
          isRead: true
        }),
        {
          where: {
            userId: 'user-123',
            isRead: false
          }
        }
      );

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          updated: 10,
          message: 'All notifications marked as read'
        }
      });
    });
  });

  // ===== DELETE ENDPOINTS =====
  describe('deleteNotification', () => {
    it('should delete notification', async () => {
      req.params = { id: 'notif-1' };

      Notification.destroy.mockResolvedValue(1);

      await notificationController.deleteNotification(req, res);

      expect(Notification.destroy).toHaveBeenCalledWith({
        where: { id: 'notif-1', userId: 'user-123' }
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Notification deleted successfully'
      });
    });

    it('should return 404 if notification not found', async () => {
      req.params = { id: 'notif-999' };
      Notification.destroy.mockResolvedValue(0);

      await notificationController.deleteNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteBatch', () => {
    it('should delete multiple notifications', async () => {
      req.body = {
        notificationIds: ['id1', 'id2']
      };

      Notification.destroy.mockResolvedValue(2);

      await notificationController.deleteBatch(req, res);

      expect(Notification.destroy).toHaveBeenCalledWith({
        where: expect.any(Object)
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          deleted: 2,
          total: 2
        }
      });
    });

    it('should validate notificationIds array', async () => {
      req.body = { notificationIds: null };

      await notificationController.deleteBatch(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('clearAll', () => {
    it('should delete all notifications for user', async () => {
      Notification.destroy.mockResolvedValue(50);

      await notificationController.clearAll(req, res);

      expect(Notification.destroy).toHaveBeenCalledWith({
        where: { userId: 'user-123' }
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          deleted: 50,
          message: 'All notifications cleared'
        }
      });
    });
  });

  // ===== POST ENDPOINT =====
  describe('createNotification', () => {
    it('should create notification with valid data', async () => {
      req.body = {
        userId: 'target-user',
        type: 'system',
        title: 'Test notification',
        message: 'This is a test'
      };

      const mockCreatedNotif = {
        id: 'notif-new',
        ...req.body
      };

      Notification.create.mockResolvedValue(mockCreatedNotif);

      await notificationController.createNotification(req, res);

      expect(Notification.create).toHaveBeenCalledWith({
        userId: 'target-user',
        type: 'system',
        title: 'Test notification',
        message: 'This is a test',
        data: {},
        deliveryMethods: ['system']
      });

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedNotif
      });
    });

    it('should validate required fields', async () => {
      req.body = {
        type: 'system',
        // Missing userId, title, message
      };

      await notificationController.createNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          code: 'NOTIFICATION_013'
        })
      );
    });

    it('should validate notification type', async () => {
      req.body = {
        userId: 'user',
        type: 'invalid-type',
        title: 'Test',
        message: 'Test'
      };

      await notificationController.createNotification(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          code: 'NOTIFICATION_014'
        })
      );
    });
  });

  // ===== HELPER METHODS =====
  describe('sendNotification', () => {
    it('should create notification and emit via Socket.io', async () => {
      const mockIO = {
        to: jest.fn().mockReturnThis(),
        emit: jest.fn()
      };

      const mockNotification = {
        id: 'notif-1',
        type: 'session',
        title: 'Test'
      };

      Notification.create.mockResolvedValue(mockNotification);

      const result = await notificationController.sendNotification(
        'user-123',
        {
          type: 'session',
          title: 'Test notification',
          message: 'Test message'
        },
        mockIO
      );

      expect(Notification.create).toHaveBeenCalled();
      expect(mockIO.to).toHaveBeenCalledWith('user:user-123');
      expect(result).toEqual(mockNotification);
    });

    it('should handle errors in sendNotification', async () => {
      Notification.create.mockRejectedValue(new Error('DB Error'));

      await expect(
        notificationController.sendNotification('user-123', {
          type: 'session',
          title: 'Test',
          message: 'Test'
        }, null)
      ).rejects.toThrow('DB Error');
    });
  });

  describe('getStats', () => {
    it('should return notification statistics', async () => {
      req.query = {};

      Notification.count.mockResolvedValue(50);

      Notification.findAll.mockResolvedValue([
        { type: 'session', count: 20 },
        { type: 'payment', count: 15 },
        { type: 'message', count: 15 }
      ]);

      await notificationController.getStats(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            total: 50,
            unread: expect.any(Number),
            byType: expect.any(Object)
          })
        })
      );
    });
  });
});
