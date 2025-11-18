/**
 * Notification Routes Integration Tests
 * Tests de integración para endpoints REST
 */

const request = require('supertest');
const express = require('express');
const { Notification, User } = require('../../../src/models');

// Mock de autenticación
const authMiddleware = (req, res, next) => {
  req.user = { id: 'test-user-123', role: 'user' };
  next();
};

// Importar controller y routes
const notificationController = require('../../../src/controllers/notificationController');
const notificationRoutes = require('../../../src/routes/notificationRoutes');

// Crear app de prueba
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use(authMiddleware);
  app.use((req, res, next) => {
    req.io = { to: jest.fn().mockReturnThis(), emit: jest.fn() };
    next();
  });
  app.use('/api/notifications', notificationRoutes);
  return app;
};

// Mock de modelos
jest.mock('../../../src/models', () => ({
  Notification: {
    findAndCountAll: jest.fn(),
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    count: jest.fn()
  },
  User: {
    findByPk: jest.fn()
  }
}));

describe('Notification Routes Integration Tests', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
    jest.clearAllMocks();
  });

  // ===== GET ENDPOINTS =====
  describe('GET /api/notifications', () => {
    it('should return 200 with notifications list', async () => {
      const mockNotifications = [
        { id: 'notif-1', type: 'session', title: 'Test 1' }
      ];

      Notification.findAndCountAll.mockResolvedValue({
        rows: mockNotifications,
        count: 1
      });

      const res = await request(app)
        .get('/api/notifications')
        .expect(200);

      expect(res.body).toEqual({
        success: true,
        data: mockNotifications,
        total: 1,
        page: 1,
        pages: 1
      });
    });

    it('should filter by read status', async () => {
      const res = await request(app)
        .get('/api/notifications?read=false')
        .expect(200);

      expect(Notification.findAndCountAll).toHaveBeenCalled();
    });

    it('should filter by type', async () => {
      const res = await request(app)
        .get('/api/notifications?type=session')
        .expect(200);

      expect(Notification.findAndCountAll).toHaveBeenCalled();
    });

    it('should paginate results', async () => {
      Notification.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 100
      });

      const res = await request(app)
        .get('/api/notifications?limit=10&offset=0')
        .expect(200);

      expect(res.body.page).toBe(1);
    });
  });

  describe('GET /api/notifications/unread/count', () => {
    it('should return unread count', async () => {
      Notification.count.mockResolvedValue(5);

      const res = await request(app)
        .get('/api/notifications/unread/count')
        .expect(200);

      expect(res.body).toEqual({
        success: true,
        data: { unreadCount: 5 }
      });
    });
  });

  describe('GET /api/notifications/stats', () => {
    it('should return notification statistics', async () => {
      Notification.count.mockResolvedValue(50);

      const res = await request(app)
        .get('/api/notifications/stats')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('total');
      expect(res.body.data).toHaveProperty('unread');
    });
  });

  describe('GET /api/notifications/:id', () => {
    it('should return notification by id', async () => {
      const mockNotif = {
        id: 'notif-1',
        userId: 'test-user-123',
        type: 'session',
        title: 'Test'
      };

      Notification.findOne.mockResolvedValue(mockNotif);

      const res = await request(app)
        .get('/api/notifications/notif-1')
        .expect(200);

      expect(res.body).toEqual({
        success: true,
        data: mockNotif
      });
    });

    it('should return 404 if not found', async () => {
      Notification.findOne.mockResolvedValue(null);

      const res = await request(app)
        .get('/api/notifications/notif-999')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ===== PATCH ENDPOINTS =====
  describe('PATCH /api/notifications/:id/read', () => {
    it('should mark notification as read', async () => {
      const mockNotif = {
        id: 'notif-1',
        userId: 'test-user-123',
        isRead: false,
        save: jest.fn()
      };

      Notification.findOne.mockResolvedValue(mockNotif);

      const res = await request(app)
        .patch('/api/notifications/notif-1/read')
        .expect(200);

      expect(mockNotif.save).toHaveBeenCalled();
      expect(res.body.success).toBe(true);
    });

    it('should return 404 if notification not found', async () => {
      Notification.findOne.mockResolvedValue(null);

      const res = await request(app)
        .patch('/api/notifications/notif-999/read')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/notifications/batch/read', () => {
    it('should mark multiple notifications as read', async () => {
      Notification.update.mockResolvedValue([3]);

      const res = await request(app)
        .patch('/api/notifications/batch/read')
        .send({
          notificationIds: ['id1', 'id2', 'id3']
        })
        .expect(200);

      expect(res.body.data.updated).toBe(3);
    });

    it('should validate notificationIds is array', async () => {
      const res = await request(app)
        .patch('/api/notifications/batch/read')
        .send({
          notificationIds: 'not-an-array'
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should reject empty array', async () => {
      const res = await request(app)
        .patch('/api/notifications/batch/read')
        .send({
          notificationIds: []
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/notifications/mark-all-read', () => {
    it('should mark all as read', async () => {
      Notification.update.mockResolvedValue([10]);

      const res = await request(app)
        .patch('/api/notifications/mark-all-read')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.updated).toBe(10);
    });
  });

  // ===== DELETE ENDPOINTS =====
  describe('DELETE /api/notifications/:id', () => {
    it('should delete notification', async () => {
      Notification.destroy.mockResolvedValue(1);

      const res = await request(app)
        .delete('/api/notifications/notif-1')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 if not found', async () => {
      Notification.destroy.mockResolvedValue(0);

      const res = await request(app)
        .delete('/api/notifications/notif-999')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/notifications/batch/delete', () => {
    it('should delete multiple notifications', async () => {
      Notification.destroy.mockResolvedValue(2);

      const res = await request(app)
        .delete('/api/notifications/batch/delete')
        .send({
          notificationIds: ['id1', 'id2']
        })
        .expect(200);

      expect(res.body.data.deleted).toBe(2);
    });

    it('should validate input', async () => {
      const res = await request(app)
        .delete('/api/notifications/batch/delete')
        .send({
          notificationIds: []
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/notifications/clear-all', () => {
    it('should delete all notifications for user', async () => {
      Notification.destroy.mockResolvedValue(50);

      const res = await request(app)
        .delete('/api/notifications/clear-all')
        .expect(200);

      expect(res.body.data.deleted).toBe(50);
      expect(res.body.data.message).toContain('cleared');
    });
  });

  // ===== POST ENDPOINT =====
  describe('POST /api/notifications', () => {
    it('should reject non-admin users', async () => {
      const res = await request(app)
        .post('/api/notifications')
        .send({
          userId: 'user',
          type: 'system',
          title: 'Test',
          message: 'Test'
        })
        .expect(403);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('admin');
    });

    it('should allow admin to create notification', async () => {
      // Crear app con usuario admin
      const adminApp = express();
      adminApp.use(express.json());
      adminApp.use((req, res, next) => {
        req.user = { id: 'admin-user', role: 'admin' };
        req.io = { to: jest.fn().mockReturnThis(), emit: jest.fn() };
        next();
      });
      adminApp.use('/api/notifications', notificationRoutes);

      Notification.create.mockResolvedValue({
        id: 'notif-new',
        userId: 'target-user',
        type: 'system',
        title: 'Test'
      });

      const res = await request(adminApp)
        .post('/api/notifications')
        .send({
          userId: 'target-user',
          type: 'system',
          title: 'Test notification',
          message: 'Test message'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
    });
  });

  // ===== ERROR HANDLING =====
  describe('Error Handling', () => {
    it('should return 500 on database error', async () => {
      Notification.findAndCountAll.mockRejectedValue(
        new Error('Database connection failed')
      );

      const res = await request(app)
        .get('/api/notifications')
        .expect(500);

      expect(res.body.success).toBe(false);
      expect(res.body.code).toBeDefined();
    });

    it('should handle validation errors', async () => {
      const res = await request(app)
        .patch('/api/notifications/batch/read')
        .send({}) // Missing required field
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ===== AUTHORIZATION =====
  describe('Authorization', () => {
    it('should only allow user to access own notifications', async () => {
      const mockNotif = {
        id: 'notif-1',
        userId: 'other-user', // Different user
        type: 'session'
      };

      Notification.findOne.mockResolvedValue(null); // Not found for current user

      const res = await request(app)
        .get('/api/notifications/notif-1')
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should only allow user to delete own notifications', async () => {
      Notification.destroy.mockResolvedValue(0); // No rows deleted

      const res = await request(app)
        .delete('/api/notifications/notif-1')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
