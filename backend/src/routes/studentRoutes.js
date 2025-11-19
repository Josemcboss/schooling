const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { studentProfileValidation, paginationValidation, uuidValidation } = require('../middleware/validator');

// Protected student routes (específicas primero)
router.get('/search', authenticate, studentController.search);
router.get('/me', authenticate, authorize('student'), studentController.getMe);
router.get('/me/sessions', authenticate, authorize('student'), studentController.getMySessions);
router.get('/me/assignments', authenticate, authorize('student'), studentController.getMyAssignments);
router.post('/profile', authenticate, authorize('student'), studentProfileValidation, studentController.createProfile);
router.put('/profile', authenticate, authorize('student'), studentProfileValidation, studentController.updateProfile);

// Admin routes
router.get('/', authenticate, authorize('admin'), paginationValidation, studentController.listAll);
router.delete('/:id', authenticate, authorize('admin'), ...uuidValidation('id'), studentController.deleteStudent);

// Public routes (genéricas al final)
router.get('/:id', ...uuidValidation('id'), studentController.getById);

module.exports = router;
