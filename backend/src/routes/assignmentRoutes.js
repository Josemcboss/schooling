/**
 * Assignment Routes
 * Rutas para operaciones CRUD de asignaciones/tareas
 */

const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createAssignmentValidation,
  submitAssignmentValidation,
  gradeAssignmentValidation,
  uuidValidation,
  paginationValidation
} = require('../middleware/validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/assignments');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de multer para uploads de asignaciones
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv',
      'image/jpeg',
      'image/png',
      'application/zip',
      'application/x-zip-compressed'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de archivo no permitido: ${file.mimetype}`), false);
    }
  }
});

// Middleware de autenticación para todas las rutas
router.use(authenticate);

/**
 * @swagger
 * /api/assignments:
 *   post:
 *     summary: Crear nueva asignación
 *     description: Permite a un tutor crear una asignación para un estudiante
 *     tags: [Assignments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titulo
 *               - descripcion
 *               - estudianteId
 *               - fechaVencimiento
 *             properties:
 *               titulo:
 *                 type: string
 *                 maxLength: 200
 *                 description: Título de la asignación
 *               descripcion:
 *                 type: string
 *                 description: Descripción detallada
 *               instrucciones:
 *                 type: string
 *                 description: Instrucciones adicionales (opcional)
 *               estudianteId:
 *                 type: string
 *                 format: uuid
 *                 description: ID del estudiante
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *                 description: ID de sesión relacionada (opcional)
 *               fechaVencimiento:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha límite de entrega
 *               prioridad:
 *                 type: string
 *                 enum: [baja, media, alta, urgente]
 *                 default: media
 *                 description: Nivel de prioridad
 *     responses:
 *       201:
 *         description: Asignación creada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo tutores)
 */
router.post('/', authorize('tutor'), createAssignmentValidation, assignmentController.create);

/**
 * @swagger
 * /api/assignments:
 *   get:
 *     summary: Obtener asignaciones con filtros
 *     description: Lista todas las asignaciones del usuario con opciones de filtrado
 *     tags: [Assignments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [pendiente, entregada, calificada, vencida, cancelada]
 *         description: Filtrar por estado
 *       - in: query
 *         name: estudianteId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filtrar por estudiante (admin)
 *       - in: query
 *         name: tutorId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filtrar por tutor (admin)
 *       - in: query
 *         name: vencidas
 *         schema:
 *           type: boolean
 *         description: Solo asignaciones vencidas
 *       - in: query
 *         name: proximas
 *         schema:
 *           type: boolean
 *         description: Solo próximas a vencer (7 días)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Lista de asignaciones
 *       401:
 *         description: No autenticado
 */
router.get('/', paginationValidation, assignmentController.list);

/**
 * @route   GET /api/assignments/stats/overview
 * @desc    Obtener estadísticas de asignaciones
 * @access  Private
 */
router.get('/stats/overview', assignmentController.getStats);

/**
 * @route   GET /api/assignments/:id
 * @desc    Obtener una asignación por ID
 * @access  Private
 */
router.get('/:id', ...uuidValidation('id'), assignmentController.getById);

/**
 * @route   PUT /api/assignments/:id
 * @desc    Actualizar asignación
 * @access  Private (Tutor o Admin)
 */
router.put('/:id', authorize('tutor', 'admin'), ...uuidValidation('id'), assignmentController.update);

/**
 * @swagger
 * /api/assignments/{id}/submit:
 *   post:
 *     summary: Entregar asignación
 *     description: Permite a un estudiante entregar archivos para una asignación
 *     tags: [Assignments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la asignación
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               comentarios:
 *                 type: string
 *                 description: Comentarios del estudiante
 *               archivos:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 maxItems: 5
 *                 description: Archivos a entregar (máx 5, 10MB cada uno)
 *     responses:
 *       200:
 *         description: Asignación entregada exitosamente
 *       400:
 *         description: Datos inválidos o archivo no permitido
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Asignación no encontrada
 */
router.post('/:id/submit', upload.array('archivos', 5), submitAssignmentValidation, assignmentController.submit);

/**
 * @swagger
 * /api/assignments/{id}/grade:
 *   post:
 *     summary: Calificar asignación
 *     description: Permite a un tutor calificar la asignación entregada
 *     tags: [Assignments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la asignación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - calificacion
 *             properties:
 *               calificacion:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 description: Calificación numérica (0-100)
 *               comentario:
 *                 type: string
 *                 description: Retroalimentación del tutor
 *               puntuacionRubrica:
 *                 type: object
 *                 description: Puntuación por criterios de rúbrica
 *     responses:
 *       200:
 *         description: Asignación calificada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo tutores)
 *       404:
 *         description: Asignación no encontrada
 */
router.post('/:id/grade', authorize('tutor', 'admin'), gradeAssignmentValidation, assignmentController.grade);

/**
 * @route   POST /api/assignments/:id/comment
 * @desc    Agregar comentario a asignación
 * @access  Private (Tutor o Estudiante)
 * @body    {string} contenido - Contenido del comentario
 */
router.post('/:id/comment', ...uuidValidation('id'), assignmentController.addComment);

/**
 * @route   POST /api/assignments/:id/upload
 * @desc    Subir archivos a asignación
 * @access  Private
 * @body    {file[]} archivos - Archivos a subir (máx 5, 10MB cada uno)
 */
router.post('/:id/upload', upload.array('archivos', 5), ...uuidValidation('id'), assignmentController.uploadFiles);

/**
 * @route   PUT /api/assignments/:id/complete
 * @desc    Marcar asignación como completada
 * @access  Private (Tutor)
 */
router.put('/:id/complete', authorize('tutor', 'admin'), ...uuidValidation('id'), assignmentController.complete);

/**
 * @route   PUT /api/assignments/:id/cancel
 * @desc    Cancelar asignación
 * @access  Private (Tutor)
 * @body    {string} motivo - Motivo de cancelación (opcional)
 */
router.put('/:id/cancel', authorize('tutor', 'admin'), ...uuidValidation('id'), assignmentController.cancel);

/**
 * @route   DELETE /api/assignments/:id
 * @desc    Eliminar asignación
 * @access  Private (Tutor o Admin)
 */
router.delete('/:id', authorize('tutor', 'admin'), ...uuidValidation('id'), assignmentController.delete);

// Manejo de errores de multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'FILE_TOO_LARGE') {
      return res.status(413).json({
        success: false,
        message: 'Archivo demasiado grande. Máximo 10MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Máximo 5 archivos permitidos.'
      });
    }
    return res.status(400).json({
      success: false,
      message: error.message
    });
  } else if (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  next();
});

module.exports = router;
