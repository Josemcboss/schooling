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

/**
 * @swagger
 * /api/v1/sessions/availability/{tutorId}:
 *   get:
 *     summary: Verificar disponibilidad de un tutor
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: tutorId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del tutor
 *     responses:
 *       200:
 *         description: Disponibilidad del tutor
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/availability/:tutorId', ...uuidValidation('tutorId'), sessionController.checkAvailability);

// Protected routes (authenticated users)

/**
 * @swagger
 * /api/v1/sessions:
 *   post:
 *     summary: Crear nueva sesión de tutoría
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tutorId
 *               - studentId
 *               - scheduledStartTime
 *               - duration
 *               - subject
 *               - modality
 *             properties:
 *               tutorId:
 *                 type: string
 *                 format: uuid
 *               studentId:
 *                 type: string
 *                 format: uuid
 *               scheduledStartTime:
 *                 type: string
 *                 format: date-time
 *                 example: 2025-11-20T15:00:00Z
 *               duration:
 *                 type: integer
 *                 minimum: 15
 *                 maximum: 480
 *                 example: 60
 *               subject:
 *                 type: string
 *                 maxLength: 100
 *                 example: Matemáticas
 *               modality:
 *                 type: string
 *                 enum: [online, in-person, hybrid]
 *                 example: online
 *               meetingUrl:
 *                 type: string
 *                 format: uri
 *                 example: https://meet.google.com/abc-defg-hij
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       201:
 *         description: Sesión creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Session'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *   get:
 *     summary: Listar sesiones con filtros
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Lista de sesiones
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', authenticate, createSessionValidation, sessionController.createSession);
router.get('/stats', authenticate, sessionController.getSessionStats);
router.get('/student', authenticate, sessionController.getStudentSessions);
router.get('/tutor/stats', authenticate, authorize('tutor'), sessionController.getTutorStats);
router.get('/tutor/pending-requests', authenticate, authorize('tutor'), sessionController.getPendingRequests);
router.get('/tutor', authenticate, authorize('tutor'), sessionController.getTutorSessions);
router.get('/', authenticate, paginationValidation, sessionController.listSessions);
router.get('/:id/conversation', authenticate, ...uuidValidation('id'), sessionController.getSessionConversation);
router.get('/:id', authenticate, ...uuidValidation('id'), sessionController.getById);

// Session state transitions
router.put('/:id/confirm', authenticate, authorize('tutor'), ...uuidValidation('id'), sessionController.confirmSession);
router.put('/:id/start', authenticate, ...uuidValidation('id'), sessionController.startSession);
router.put('/:id/complete', authenticate, authorize('tutor'), ...uuidValidation('id'), sessionController.completeSession);
router.put('/:id/cancel', authenticate, ...uuidValidation('id'), sessionController.cancelSession);
router.put('/:id/reschedule', authenticate, updateSessionValidation, sessionController.rescheduleSession);

// Delete session (solo sesiones completadas)
router.delete('/:id', authenticate, ...uuidValidation('id'), sessionController.deleteSession);

module.exports = router;

