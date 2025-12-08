/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Obtener perfil de estudiante
 *     description: Obtiene información de un estudiante por ID
 *     tags: [Students]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del estudiante
 *     responses:
 *       200:
 *         description: Perfil del estudiante
 *       404:
 *         description: Estudiante no encontrado
 */
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { studentProfileValidation, paginationValidation, uuidValidation } = require('../middleware/validator');

/**
 * @swagger
 * /api/students/me/sessions:
 *   get:
 *     summary: Obtener sesiones del estudiante
 *     description: Lista todas las sesiones del estudiante autenticado
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de sesiones
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo estudiantes)
 */
/**
 * @swagger
 * /api/students/me/assignments:
 *   get:
 *     summary: Obtener asignaciones del estudiante
 *     description: Lista todas las asignaciones del estudiante autenticado
 *     tags: [Students]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de asignaciones
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo estudiantes)
 */
// Protected student routes (específicas primero)
router.get('/search', authenticate, studentController.search);
router.get('/me', authenticate, authorize('student'), studentController.getMe);
router.get('/me/sessions', authenticate, authorize('student'), studentController.getMySessions);
router.get('/me/assignments', authenticate, authorize('student'), studentController.getMyAssignments);
router.post('/profile', authenticate, authorize('student'), studentProfileValidation, studentController.createProfile);
router.put('/profile', authenticate, authorize('student'), studentProfileValidation, studentController.updateProfile);

// Admin and Tutor routes
router.get('/', authenticate, authorize('admin', 'tutor'), paginationValidation, studentController.listAll);
router.delete('/:id', authenticate, authorize('admin'), ...uuidValidation('id'), studentController.deleteStudent);

// Public routes (genéricas al final)
router.get('/:id', ...uuidValidation('id'), studentController.getById);

module.exports = router;
