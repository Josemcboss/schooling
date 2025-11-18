const sessionController = require('../../../src/controllers/sessionController');
const { Session, User, Tutor } = require('../../../src/models');
const { logger } = require('../../../src/utils/logger');

jest.mock('../../../src/models');
jest.mock('../../../src/utils/logger');

describe('Session Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getSessions', () => {
    it('should get all sessions with pagination', async () => {
      const mockSessions = [
        {
          id: 'session-1',
          title: 'Math Session',
          scheduledDate: new Date(),
          tutorId: 'tutor-1',
          studentId: 'student-1',
          status: 'scheduled'
        }
      ];

      Session.findAndCountAll.mockResolvedValue({
        rows: mockSessions,
        count: 1
      });

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessions(req, res);

      expect(Session.findAndCountAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockSessions,
        total: 1,
        limit: 10,
        offset: 0
      });
    });

    it('should filter sessions by status', async () => {
      const mockSessions = [
        { id: 'session-1', status: 'completed' }
      ];

      Session.findAndCountAll.mockResolvedValue({
        rows: mockSessions,
        count: 1
      });

      const req = {
        user: { id: 'user-1' },
        query: { status: 'completed', limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessions(req, res);

      expect(Session.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'completed' })
        })
      );
    });

    it('should handle errors', async () => {
      Session.findAndCountAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessions(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error fetching sessions'
      });
    });
  });

  describe('getSessionById', () => {
    it('should get a single session by ID', async () => {
      const mockSession = {
        id: 'session-1',
        title: 'Math Session',
        tutorId: 'tutor-1',
        studentId: 'student-1',
        Tutor: { id: 'tutor-1', firstName: 'John' },
        User: { id: 'student-1', firstName: 'Jane' }
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'user-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessionById(req, res);

      expect(Session.findByPk).toHaveBeenCalledWith('session-1', expect.any(Object));
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockSession
      });
    });

    it('should return 404 when session not found', async () => {
      Session.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'user-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessionById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Session not found'
      });
    });

    it('should handle database errors', async () => {
      Session.findByPk.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getSessionById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createSession', () => {
    it('should create a new session', async () => {
      const sessionData = {
        title: 'Math Session',
        description: 'Algebra basics',
        scheduledDate: new Date('2024-01-15'),
        duration: 60,
        tutorId: 'tutor-1',
        studentId: 'student-1'
      };

      const mockSession = {
        id: 'session-1',
        ...sessionData,
        status: 'scheduled'
      };

      Session.create.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1', role: 'tutor' },
        body: sessionData
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.createSession(req, res);

      expect(Session.create).toHaveBeenCalledWith(expect.objectContaining(sessionData));
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockSession,
        message: 'Session created successfully'
      });
    });

    it('should validate required fields', async () => {
      const req = {
        user: { id: 'tutor-1' },
        body: { title: 'Math Session' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.createSession(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });

    it('should handle creation errors', async () => {
      Session.create.mockRejectedValue(new Error('Creation failed'));

      const req = {
        user: { id: 'tutor-1' },
        body: {
          title: 'Math Session',
          scheduledDate: new Date(),
          tutorId: 'tutor-1',
          studentId: 'student-1',
          duration: 60
        }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.createSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateSession', () => {
    it('should update a session', async () => {
      const mockSession = {
        id: 'session-1',
        title: 'Math Session',
        update: jest.fn().mockResolvedValue({
          id: 'session-1',
          title: 'Updated Math Session'
        })
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' },
        body: { title: 'Updated Math Session' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.updateSession(req, res);

      expect(Session.findByPk).toHaveBeenCalledWith('session-1');
      expect(mockSession.update).toHaveBeenCalledWith({ title: 'Updated Math Session' });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
        message: 'Session updated successfully'
      });
    });

    it('should return 404 when session not found', async () => {
      Session.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'invalid-id' },
        body: { title: 'Updated Title' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.updateSession(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should handle update errors', async () => {
      const mockSession = {
        id: 'session-1',
        update: jest.fn().mockRejectedValue(new Error('Update failed'))
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' },
        body: { title: 'Updated Title' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.updateSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('cancelSession', () => {
    it('should cancel a session', async () => {
      const mockSession = {
        id: 'session-1',
        status: 'scheduled',
        update: jest.fn().mockResolvedValue({
          id: 'session-1',
          status: 'cancelled'
        })
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.cancelSession(req, res);

      expect(mockSession.update).toHaveBeenCalledWith({
        status: 'cancelled',
        cancelledAt: expect.any(Date)
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Session cancelled successfully'
      });
    });

    it('should not allow cancelling completed sessions', async () => {
      const mockSession = {
        id: 'session-1',
        status: 'completed'
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.cancelSession(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Cannot cancel a completed session'
      });
    });

    it('should return 404 when session not found', async () => {
      Session.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.cancelSession(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('completeSession', () => {
    it('should mark session as completed', async () => {
      const mockSession = {
        id: 'session-1',
        status: 'scheduled',
        update: jest.fn().mockResolvedValue({
          id: 'session-1',
          status: 'completed'
        })
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.completeSession(req, res);

      expect(mockSession.update).toHaveBeenCalledWith({
        status: 'completed',
        completedAt: expect.any(Date)
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Session completed successfully'
      });
    });

    it('should handle completion errors', async () => {
      Session.findByPk.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.completeSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteSession', () => {
    it('should delete a session', async () => {
      const mockSession = {
        id: 'session-1',
        destroy: jest.fn().mockResolvedValue()
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.deleteSession(req, res);

      expect(mockSession.destroy).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Session deleted successfully'
      });
    });

    it('should return 404 when session not found', async () => {
      Session.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.deleteSession(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should handle deletion errors', async () => {
      const mockSession = {
        id: 'session-1',
        destroy: jest.fn().mockRejectedValue(new Error('Deletion failed'))
      };

      Session.findByPk.mockResolvedValue(mockSession);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'session-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.deleteSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getUserSessions', () => {
    it('should get all sessions for a specific user', async () => {
      const mockSessions = [
        { id: 'session-1', studentId: 'user-1' },
        { id: 'session-2', studentId: 'user-1' }
      ];

      Session.findAll.mockResolvedValue(mockSessions);

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getUserSessions(req, res);

      expect(Session.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ studentId: 'user-1' })
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockSessions
      });
    });

    it('should handle errors when fetching user sessions', async () => {
      Session.findAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getUserSessions(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getTutorSessions', () => {
    it('should get all sessions for a tutor', async () => {
      const mockSessions = [
        { id: 'session-1', tutorId: 'tutor-1' },
        { id: 'session-2', tutorId: 'tutor-1' }
      ];

      Session.findAll.mockResolvedValue(mockSessions);

      const req = {
        user: { id: 'tutor-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getTutorSessions(req, res);

      expect(Session.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ tutorId: 'tutor-1' })
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockSessions
      });
    });

    it('should handle errors when fetching tutor sessions', async () => {
      Session.findAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'tutor-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await sessionController.getTutorSessions(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
