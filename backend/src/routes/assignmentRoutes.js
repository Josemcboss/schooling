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

// Configuración de multer para uploads de asignaciones
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads/assignments'));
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
 * @route   POST /api/assignments
 * @desc    Crear nueva asignación
 * @access  Private (Tutor)
 * @body    {string} titulo - Título de la asignación
 * @body    {string} descripcion - Descripción detallada
 * @body    {string} instrucciones - Instrucciones opcionales
 * @body    {string} estudianteId - ID del estudiante
 * @body    {string} sessionId - ID de sesión (opcional)
 * @body    {string} fechaVencimiento - Fecha de vencimiento (ISO)
 * @body    {string} prioridad - baja, media, alta, urgente
 */
router.post('/', authorize(['tutor']), createAssignmentValidation, assignmentController.create);

/**
 * @route   GET /api/assignments
 * @desc    Obtener asignaciones con filtros
 * @access  Private
 * @query   {string} estado - Filtrar por estado
 * @query   {string} estudianteId - Filtrar por estudiante (admin)
 * @query   {string} tutorId - Filtrar por tutor (admin)
 * @query   {boolean} vencidas - Solo asignaciones vencidas
 * @query   {boolean} proximas - Solo próximas a vencer (7 días)
 * @query   {string} filtro - Búsqueda por texto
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
router.put('/:id', authorize(['tutor', 'admin']), ...uuidValidation('id'), assignmentController.update);

/**
 * @route   POST /api/assignments/:id/submit
 * @desc    Entregar asignación (estudiante envía archivos)
 * @access  Private (Estudiante)
 * @body    {string} comentarios - Comentarios del estudiante
 */
router.post('/:id/submit', upload.array('archivos', 5), submitAssignmentValidation, assignmentController.submit);

/**
 * @route   POST /api/assignments/:id/grade
 * @desc    Calificar asignación
 * @access  Private (Tutor)
 * @body    {number} calificacion - 0-100
 * @body    {string} comentario - Comentario de calificación
 * @body    {object} puntuacionRubrica - Puntuación por criterio
 */
router.post('/:id/grade', authorize(['tutor', 'admin']), gradeAssignmentValidation, assignmentController.grade);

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
router.put('/:id/complete', authorize(['tutor', 'admin']), ...uuidValidation('id'), assignmentController.complete);

/**
 * @route   PUT /api/assignments/:id/cancel
 * @desc    Cancelar asignación
 * @access  Private (Tutor)
 * @body    {string} motivo - Motivo de cancelación (opcional)
 */
router.put('/:id/cancel', authorize(['tutor', 'admin']), ...uuidValidation('id'), assignmentController.cancel);

/**
 * @route   DELETE /api/assignments/:id
 * @desc    Eliminar asignación
 * @access  Private (Tutor o Admin)
 */
router.delete('/:id', authorize(['tutor', 'admin']), ...uuidValidation('id'), assignmentController.delete);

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
