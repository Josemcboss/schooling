const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { authenticate, authorize } = require('../middleware/auth');
const { 
  createSessionValidation, 
  updateSessionValidation,
  paginationValidation,
  uuidValidation 
} = require('../middleware/validator');

// Public routes
router.get('/availability/:tutorId', ...uuidValidation('tutorId'), sessionController.checkAvailability);

// Protected routes (authenticated users)
router.post('/', authenticate, createSessionValidation, sessionController.createSession);
router.get('/stats', authenticate, sessionController.getSessionStats);
router.get('/student', authenticate, sessionController.getStudentSessions);
router.get('/tutor', authenticate, authorize('tutor'), sessionController.getTutorSessions);
router.get('/', authenticate, paginationValidation, sessionController.listSessions);
router.get('/:id', authenticate, ...uuidValidation('id'), sessionController.getById);

// Session state transitions
router.put('/:id/confirm', authenticate, authorize('tutor'), ...uuidValidation('id'), sessionController.confirmSession);
router.put('/:id/start', authenticate, ...uuidValidation('id'), sessionController.startSession);
router.put('/:id/complete', authenticate, authorize('tutor'), ...uuidValidation('id'), sessionController.completeSession);
router.put('/:id/cancel', authenticate, ...uuidValidation('id'), sessionController.cancelSession);
router.put('/:id/reschedule', authenticate, updateSessionValidation, sessionController.rescheduleSession);

module.exports = router;
