const assignmentController = require('../../../src/controllers/assignmentController');
const { Assignment, User, Session } = require('../../../src/models');
const { logger } = require('../../../src/utils/logger');

jest.mock('../../../src/models');
jest.mock('../../../src/utils/logger');

describe('Assignment Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAssignments', () => {
    it('should get all assignments with pagination', async () => {
      const mockAssignments = [
        {
          id: 'assign-1',
          title: 'Math Homework',
          sessionId: 'session-1',
          status: 'pending'
        },
        {
          id: 'assign-2',
          title: 'Algebra Problems',
          sessionId: 'session-1',
          status: 'submitted'
        }
      ];

      Assignment.findAndCountAll.mockResolvedValue({
        rows: mockAssignments,
        count: 2
      });

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignments(req, res);

      expect(Assignment.findAndCountAll).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAssignments,
        total: 2,
        limit: 10,
        offset: 0
      });
    });

    it('should filter assignments by status', async () => {
      const mockAssignments = [
        { id: 'assign-1', status: 'pending' }
      ];

      Assignment.findAndCountAll.mockResolvedValue({
        rows: mockAssignments,
        count: 1
      });

      const req = {
        user: { id: 'user-1' },
        query: { status: 'pending', limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignments(req, res);

      expect(Assignment.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'pending' })
        })
      );
    });

    it('should handle pagination correctly', async () => {
      Assignment.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 0
      });

      const req = {
        user: { id: 'user-1' },
        query: { limit: 20, offset: 40 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignments(req, res);

      expect(Assignment.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          limit: 20,
          offset: 40
        })
      );
    });

    it('should handle errors', async () => {
      Assignment.findAndCountAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignments(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error fetching assignments'
      });
    });
  });

  describe('getAssignmentById', () => {
    it('should get a single assignment by ID', async () => {
      const mockAssignment = {
        id: 'assign-1',
        title: 'Math Homework',
        description: 'Chapter 5 exercises',
        dueDate: new Date(),
        Session: { id: 'session-1', title: 'Math Class' },
        Submissions: []
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'user-1' },
        params: { id: 'assign-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentById(req, res);

      expect(Assignment.findByPk).toHaveBeenCalledWith('assign-1', expect.any(Object));
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAssignment
      });
    });

    it('should return 404 when assignment not found', async () => {
      Assignment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'user-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Assignment not found'
      });
    });

    it('should handle database errors', async () => {
      Assignment.findByPk.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        params: { id: 'assign-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createAssignment', () => {
    it('should create a new assignment', async () => {
      const assignmentData = {
        title: 'Math Homework',
        description: 'Chapter 5 exercises',
        sessionId: 'session-1',
        dueDate: new Date('2024-01-20'),
        instructions: 'Complete all problems'
      };

      const mockAssignment = {
        id: 'assign-1',
        ...assignmentData,
        createdAt: new Date()
      };

      Assignment.create.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'tutor-1', role: 'tutor' },
        body: assignmentData
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.createAssignment(req, res);

      expect(Assignment.create).toHaveBeenCalledWith(expect.objectContaining(assignmentData));
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAssignment,
        message: 'Assignment created successfully'
      });
    });

    it('should validate required fields', async () => {
      const req = {
        user: { id: 'tutor-1' },
        body: { title: 'Math Homework' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.createAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    });

    it('should handle creation errors', async () => {
      Assignment.create.mockRejectedValue(new Error('Creation failed'));

      const req = {
        user: { id: 'tutor-1' },
        body: {
          title: 'Math Homework',
          description: 'Chapter 5',
          sessionId: 'session-1',
          dueDate: new Date('2024-01-20')
        }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.createAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateAssignment', () => {
    it('should update an assignment', async () => {
      const mockAssignment = {
        id: 'assign-1',
        title: 'Math Homework',
        update: jest.fn().mockResolvedValue({
          id: 'assign-1',
          title: 'Updated Math Homework'
        })
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'assign-1' },
        body: { title: 'Updated Math Homework' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.updateAssignment(req, res);

      expect(Assignment.findByPk).toHaveBeenCalledWith('assign-1');
      expect(mockAssignment.update).toHaveBeenCalledWith({ title: 'Updated Math Homework' });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
        message: 'Assignment updated successfully'
      });
    });

    it('should return 404 when assignment not found', async () => {
      Assignment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'invalid-id' },
        body: { title: 'Updated Title' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.updateAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should handle update errors', async () => {
      const mockAssignment = {
        id: 'assign-1',
        update: jest.fn().mockRejectedValue(new Error('Update failed'))
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'assign-1' },
        body: { title: 'Updated Title' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.updateAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteAssignment', () => {
    it('should delete an assignment', async () => {
      const mockAssignment = {
        id: 'assign-1',
        destroy: jest.fn().mockResolvedValue()
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'assign-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.deleteAssignment(req, res);

      expect(mockAssignment.destroy).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Assignment deleted successfully'
      });
    });

    it('should return 404 when assignment not found', async () => {
      Assignment.findByPk.mockResolvedValue(null);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'invalid-id' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.deleteAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should handle deletion errors', async () => {
      const mockAssignment = {
        id: 'assign-1',
        destroy: jest.fn().mockRejectedValue(new Error('Deletion failed'))
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'tutor-1' },
        params: { id: 'assign-1' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.deleteAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getAssignmentsBySession', () => {
    it('should get all assignments for a session', async () => {
      const mockAssignments = [
        { id: 'assign-1', sessionId: 'session-1' },
        { id: 'assign-2', sessionId: 'session-1' }
      ];

      Assignment.findAll.mockResolvedValue(mockAssignments);

      const req = {
        user: { id: 'user-1' },
        params: { sessionId: 'session-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentsBySession(req, res);

      expect(Assignment.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ sessionId: 'session-1' })
        })
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAssignments
      });
    });

    it('should handle errors', async () => {
      Assignment.findAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'user-1' },
        params: { sessionId: 'session-1' },
        query: { limit: 10, offset: 0 }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentsBySession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('submitAssignment', () => {
    it('should submit an assignment', async () => {
      const mockAssignment = {
        id: 'assign-1',
        status: 'pending'
      };

      const mockSubmission = {
        id: 'submission-1',
        assignmentId: 'assign-1',
        studentId: 'student-1',
        submittedAt: new Date()
      };

      Assignment.findByPk.mockResolvedValue(mockAssignment);

      const req = {
        user: { id: 'student-1' },
        params: { id: 'assign-1' },
        body: { content: 'My solution', file: 'solution.pdf' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.submitAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });

    it('should validate required fields for submission', async () => {
      const req = {
        user: { id: 'student-1' },
        params: { id: 'assign-1' },
        body: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.submitAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should handle submission errors', async () => {
      Assignment.findByPk.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'student-1' },
        params: { id: 'assign-1' },
        body: { content: 'My solution' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.submitAssignment(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('gradeAssignment', () => {
    it('should grade a submitted assignment', async () => {
      const mockSubmission = {
        id: 'submission-1',
        update: jest.fn().mockResolvedValue({
          id: 'submission-1',
          grade: 95,
          feedback: 'Excellent work'
        })
      };

      const Assignment = require('../../../src/models').Assignment;
      const mockAssignmentModel = {
        Submission: {
          findByPk: jest.fn().mockResolvedValue(mockSubmission)
        }
      };

      const req = {
        user: { id: 'tutor-1', role: 'tutor' },
        params: { id: 'submission-1' },
        body: { grade: 95, feedback: 'Excellent work' }
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.gradeAssignment(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });
  });

  describe('getAssignmentStats', () => {
    it('should get assignment statistics', async () => {
      Assignment.findAll.mockResolvedValue([
        { id: 'assign-1', status: 'completed', submissions: 5 },
        { id: 'assign-2', status: 'pending', submissions: 2 }
      ]);

      const req = {
        user: { id: 'tutor-1' },
        query: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentStats(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });

    it('should handle errors when fetching stats', async () => {
      Assignment.findAll.mockRejectedValue(new Error('DB Error'));

      const req = {
        user: { id: 'tutor-1' },
        query: {}
      };
      const res = {
        json: jest.fn(),
        status: jest.fn().mockReturnThis()
      };

      await assignmentController.getAssignmentStats(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
