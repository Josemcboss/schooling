const {
  initializeNotificationHandlers,
  sendToUser,
  broadcastNotification,
  notifyListUpdate
} = require('../../../src/socket/notificationSocket');
const { Notification, User } = require('../../../src/models');
const { logger } = require('../../../src/utils/logger');

jest.mock('../../../src/models');
jest.mock('../../../src/utils/logger');

describe('Notification Socket Events', () => {
  let mockSocket;
  let mockIo;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock socket methods
    mockSocket = {
      on: jest.fn(),
      emit: jest.fn(),
      join: jest.fn(),
      leave: jest.fn(),
      to: jest.fn(),
      broadcast: {
        emit: jest.fn()
      },
      disconnect: jest.fn(),
      id: 'socket-123',
      userId: 'user-1',
      handshake: {
        auth: { userId: 'user-1' }
      }
    };

    // Mock io instance
    mockIo = {
      to: jest.fn().mockReturnValue({
        emit: jest.fn()
      }),
      emit: jest.fn(),
      sockets: {
        in: jest.fn().mockReturnValue({
          emit: jest.fn()
        })
      }
    };

    mockSocket.to.mockReturnValue({
      emit: jest.fn()
    });
  });

  describe('initializeNotificationHandlers', () => {
    it('should set up notification event listeners', () => {
      initializeNotificationHandlers(mockSocket, mockIo);

      expect(mockSocket.on).toHaveBeenCalledWith(
        'notification-read',
        expect.any(Function)
      );
      expect(mockSocket.on).toHaveBeenCalledWith(
        'notification-deleted',
        expect.any(Function)
      );
      expect(mockSocket.on).toHaveBeenCalledWith(
        'get-unread-count',
        expect.any(Function)
      );
      expect(mockSocket.on).toHaveBeenCalledWith(
        'get-notifications',
        expect.any(Function)
      );
    });

    it('should handle notification-read event', async () => {
      const eventHandler = jest.fn();
      mockSocket.on.mockImplementation((event, handler) => {
        if (event === 'notification-read') {
          eventHandler.mockImplementation(handler);
        }
      });

      initializeNotificationHandlers(mockSocket, mockIo);

      // Simulate event
      const readHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'notification-read'
      )[1];

      expect(readHandler).toBeDefined();
    });

    it('should handle notification-deleted event', async () => {
      mockSocket.on.mockImplementation((event, handler) => {
        if (event === 'notification-deleted') {
          expect(handler).toBeDefined();
        }
      });

      initializeNotificationHandlers(mockSocket, mockIo);

      const deleteHandler = mockSocket.on.mock.calls.find(
        call => call[0] === 'notification-deleted'
      )[1];

      expect(deleteHandler).toBeDefined();
    });

    it('should handle get-unread-count event', async () => {
      const mockNotifications = [
        { id: 'notif-1', read: false, userId: 'user-1' },
        { id: 'notif-2', read: false, userId: 'user-1' }
      ];

      Notification.count.mockResolvedValue(2);

      mockSocket.on.mockImplementation((event, handler) => {
        if (event === 'get-unread-count') {
          expect(handler).toBeDefined();
        }
      });

      initializeNotificationHandlers(mockSocket, mockIo);
    });

    it('should handle get-notifications event', async () => {
      const mockNotifications = [
        { id: 'notif-1', message: 'Test 1', read: false },
        { id: 'notif-2', message: 'Test 2', read: false }
      ];

      Notification.findAll.mockResolvedValue(mockNotifications);

      mockSocket.on.mockImplementation((event, handler) => {
        if (event === 'get-notifications') {
          expect(handler).toBeDefined();
        }
      });

      initializeNotificationHandlers(mockSocket, mockIo);
    });

    it('should log on socket connection', () => {
      initializeNotificationHandlers(mockSocket, mockIo);

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('socket')
      );
    });

    it('should handle connection errors', () => {
      const error = new Error('Connection failed');
      Notification.count.mockRejectedValue(error);

      initializeNotificationHandlers(mockSocket, mockIo);

      expect(logger.error).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe('sendToUser', () => {
    it('should send notification to specific user', () => {
      const notification = {
        id: 'notif-1',
        userId: 'user-2',
        message: 'You have a new session',
        type: 'session'
      };

      sendToUser(mockIo, 'user-2', notification);

      expect(mockIo.to).toHaveBeenCalledWith(`user-user-2`);
    });

    it('should emit notification-received event', () => {
      const notification = {
        id: 'notif-1',
        message: 'Test notification'
      };

      sendToUser(mockIo, 'user-1', notification);

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'notification-received',
        expect.any(Object)
      );
    });

    it('should handle missing userId gracefully', () => {
      const notification = {
        id: 'notif-1',
        message: 'Test'
      };

      expect(() => sendToUser(mockIo, null, notification)).not.toThrow();
    });

    it('should handle empty notification gracefully', () => {
      expect(() => sendToUser(mockIo, 'user-1', null)).not.toThrow();
    });

    it('should include notification metadata', () => {
      const notification = {
        id: 'notif-1',
        message: 'Test',
        type: 'payment',
        createdAt: new Date(),
        read: false
      };

      sendToUser(mockIo, 'user-1', notification);

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'notification-received',
        expect.objectContaining({
          id: 'notif-1',
          message: 'Test',
          type: 'payment'
        })
      );
    });

    it('should handle real-time notification batches', () => {
      const notifications = [
        { id: 'notif-1', message: 'Test 1' },
        { id: 'notif-2', message: 'Test 2' }
      ];

      notifications.forEach(notif => {
        sendToUser(mockIo, 'user-1', notif);
      });

      expect(mockIo.to).toHaveBeenCalledTimes(2);
    });
  });

  describe('broadcastNotification', () => {
    it('should broadcast notification to all connected users', () => {
      const notification = {
        id: 'notif-1',
        message: 'System announcement',
        type: 'system'
      };

      broadcastNotification(mockIo, notification);

      expect(mockIo.emit).toHaveBeenCalledWith(
        'notification-broadcast',
        expect.any(Object)
      );
    });

    it('should include notification type in broadcast', () => {
      const notification = {
        id: 'notif-1',
        message: 'Alert',
        type: 'alert'
      };

      broadcastNotification(mockIo, notification);

      expect(mockIo.emit).toHaveBeenCalledWith(
        'notification-broadcast',
        expect.objectContaining({ type: 'alert' })
      );
    });

    it('should handle broadcast with metadata', () => {
      const notification = {
        id: 'notif-1',
        message: 'Promotion',
        type: 'promotion',
        priority: 'high',
        expiresAt: new Date()
      };

      broadcastNotification(mockIo, notification);

      const emitCall = mockIo.emit.mock.calls[0];
      expect(emitCall[0]).toBe('notification-broadcast');
      expect(emitCall[1]).toHaveProperty('priority', 'high');
    });

    it('should handle multiple broadcasts', () => {
      const notifications = [
        { id: 'notif-1', message: 'Test 1' },
        { id: 'notif-2', message: 'Test 2' },
        { id: 'notif-3', message: 'Test 3' }
      ];

      notifications.forEach(notif => {
        broadcastNotification(mockIo, notif);
      });

      expect(mockIo.emit).toHaveBeenCalledTimes(3);
    });

    it('should log broadcast events', () => {
      const notification = {
        id: 'notif-1',
        message: 'Test'
      };

      broadcastNotification(mockIo, notification);

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('broadcast')
      );
    });
  });

  describe('notifyListUpdate', () => {
    it('should notify user of list update', () => {
      notifyListUpdate(mockIo, 'user-1', {
        action: 'add',
        notificationId: 'notif-1'
      });

      expect(mockIo.to).toHaveBeenCalledWith(`user-user-1`);
    });

    it('should emit list-updated event', () => {
      notifyListUpdate(mockIo, 'user-1', {
        action: 'add',
        notificationId: 'notif-1'
      });

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'list-updated',
        expect.any(Object)
      );
    });

    it('should include action metadata', () => {
      const updateData = {
        action: 'delete',
        notificationId: 'notif-1',
        count: 5
      };

      notifyListUpdate(mockIo, 'user-1', updateData);

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'list-updated',
        expect.objectContaining({
          action: 'delete',
          notificationId: 'notif-1'
        })
      );
    });

    it('should handle batch update action', () => {
      notifyListUpdate(mockIo, 'user-1', {
        action: 'batch-read',
        count: 3,
        notificationIds: ['notif-1', 'notif-2', 'notif-3']
      });

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'list-updated',
        expect.objectContaining({
          action: 'batch-read'
        })
      );
    });

    it('should handle clear-all action', () => {
      notifyListUpdate(mockIo, 'user-1', {
        action: 'clear-all',
        deletedCount: 10
      });

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledWith(
        'list-updated',
        expect.objectContaining({ action: 'clear-all' })
      );
    });

    it('should handle multiple list updates', () => {
      notifyListUpdate(mockIo, 'user-1', { action: 'add', notificationId: 'notif-1' });
      notifyListUpdate(mockIo, 'user-1', { action: 'update', notificationId: 'notif-1' });
      notifyListUpdate(mockIo, 'user-1', { action: 'delete', notificationId: 'notif-1' });

      const emitFn = mockIo.to().emit;
      expect(emitFn).toHaveBeenCalledTimes(3);
    });

    it('should handle null userId gracefully', () => {
      expect(() => notifyListUpdate(mockIo, null, {
        action: 'add',
        notificationId: 'notif-1'
      })).not.toThrow();
    });

    it('should log list update events', () => {
      notifyListUpdate(mockIo, 'user-1', {
        action: 'add',
        notificationId: 'notif-1'
      });

      expect(logger.debug).toHaveBeenCalledWith(
        expect.stringContaining('list update')
      );
    });
  });

  describe('Real-time Event Flow', () => {
    it('should handle complete notification workflow', () => {
      // 1. Initialize handlers
      initializeNotificationHandlers(mockSocket, mockIo);

      // 2. Send notification to user
      const notification = {
        id: 'notif-1',
        userId: 'user-1',
        message: 'New session scheduled'
      };
      sendToUser(mockIo, 'user-1', notification);

      // 3. Notify list update
      notifyListUpdate(mockIo, 'user-1', {
        action: 'add',
        notificationId: 'notif-1'
      });

      // 4. Broadcast system notification
      broadcastNotification(mockIo, {
        id: 'system-1',
        message: 'System update',
        type: 'system'
      });

      expect(mockSocket.on).toHaveBeenCalled();
      expect(mockIo.to).toHaveBeenCalled();
      expect(mockIo.emit).toHaveBeenCalled();
    });

    it('should maintain room isolation', () => {
      // Send to different users
      sendToUser(mockIo, 'user-1', { id: 'notif-1' });
      sendToUser(mockIo, 'user-2', { id: 'notif-2' });

      const calls = mockIo.to.mock.calls;
      expect(calls[0][0]).toBe('user-user-1');
      expect(calls[1][0]).toBe('user-user-2');
    });

    it('should handle concurrent notifications', () => {
      const users = ['user-1', 'user-2', 'user-3', 'user-4', 'user-5'];
      
      users.forEach(userId => {
        sendToUser(mockIo, userId, {
          id: `notif-${userId}`,
          message: `Notification for ${userId}`
        });
      });

      expect(mockIo.to).toHaveBeenCalledTimes(5);
    });
  });
});
