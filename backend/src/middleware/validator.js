const { body, param, query, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHandler');

// Middleware para manejar resultados de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
        value: err.value
      }))
    });
  }
  
  next();
};

// Validaciones para autenticación
const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ min: 2, max: 50 })
    .withMessage('El apellido debe tener entre 2 y 50 caracteres'),
  body('role')
    .optional()
    .isIn(['student', 'tutor', 'admin'])
    .withMessage('Rol inválido'),
  handleValidationErrors
];

const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida'),
  handleValidationErrors
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('La contraseña actual es requerida'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('La nueva contraseña debe tener al menos 6 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La nueva contraseña debe contener al menos una mayúscula, una minúscula y un número'),
  handleValidationErrors
];

// Validaciones para usuarios
const updateProfileValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El apellido debe tener entre 2 y 50 caracteres'),
  body('phoneNumber')
    .optional()
    .isMobilePhone()
    .withMessage('Número de teléfono inválido'),
  handleValidationErrors
];

const userIdValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de usuario inválido'),
  handleValidationErrors
];

// Validaciones para paginación
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número mayor a 0'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe ser entre 1 y 100'),
  handleValidationErrors
];

// Validaciones para búsqueda
const searchValidation = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('La búsqueda debe tener entre 1 y 100 caracteres'),
  handleValidationErrors
];

// Validación de UUID genérica
const uuidValidation = (fieldName = 'id') => [
  param(fieldName)
    .isUUID()
    .withMessage(`${fieldName} inválido`),
  handleValidationErrors
];

// Validación de email
const emailValidation = [
  body('email')
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  handleValidationErrors
];

// ===== VALIDACIONES PARA SESIONES =====
const createSessionValidation = [
  body('tutorId')
    .isUUID()
    .withMessage('ID de tutor inválido'),
  body('studentId')
    .isUUID()
    .withMessage('ID de estudiante inválido'),
  body('scheduledStartTime')
    .isISO8601()
    .withMessage('Fecha de inicio inválida')
    .custom((value) => {
      const date = new Date(value);
      if (date < new Date()) {
        throw new Error('La fecha debe ser futura');
      }
      return true;
    }),
  body('duration')
    .isInt({ min: 15, max: 480 })
    .withMessage('La duración debe estar entre 15 y 480 minutos'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('La materia es requerida')
    .isLength({ max: 100 })
    .withMessage('La materia no puede exceder 100 caracteres'),
  body('modality')
    .isIn(['online', 'in-person', 'hybrid'])
    .withMessage('Modalidad inválida'),
  body('meetingUrl')
    .optional()
    .isURL()
    .withMessage('URL de reunión inválida'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas no pueden exceder 1000 caracteres'),
  handleValidationErrors
];

const updateSessionValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('status')
    .optional()
    .isIn(['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show', 'rescheduled'])
    .withMessage('Estado inválido'),
  body('actualStartTime')
    .optional()
    .isISO8601()
    .withMessage('Fecha de inicio real inválida'),
  body('actualEndTime')
    .optional()
    .isISO8601()
    .withMessage('Fecha de fin real inválida'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Las notas no pueden exceder 1000 caracteres'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA PAGOS =====
const createPaymentValidation = [
  body('sessionId')
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('studentId')
    .isUUID()
    .withMessage('ID de estudiante inválido'),
  body('tutorId')
    .isUUID()
    .withMessage('ID de tutor inválido'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('El monto debe ser mayor a 0'),
  body('currency')
    .optional()
    .isIn(['USD', 'EUR', 'MXN', 'ARS', 'COP'])
    .withMessage('Moneda inválida'),
  body('paymentMethod')
    .isIn(['card', 'bank-transfer', 'cash', 'other'])
    .withMessage('Método de pago inválido'),
  handleValidationErrors
];

const processPaymentValidation = [
  body('paymentIntentId')
    .notEmpty()
    .withMessage('ID de intento de pago requerido'),
  body('paymentMethodId')
    .notEmpty()
    .withMessage('ID de método de pago requerido'),
  handleValidationErrors
];

const refundPaymentValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de pago inválido'),
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('La razón del reembolso es requerida')
    .isLength({ max: 500 })
    .withMessage('La razón no puede exceder 500 caracteres'),
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('El monto del reembolso debe ser mayor a 0'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA MENSAJES =====
const sendMessageValidation = [
  body('receiverId')
    .optional()
    .isUUID()
    .withMessage('ID de receptor inválido'),
  body('sessionId')
    .optional()
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('El contenido es requerido')
    .isLength({ max: 5000 })
    .withMessage('El contenido no puede exceder 5000 caracteres'),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file', 'audio', 'video', 'system', 'link'])
    .withMessage('Tipo de mensaje inválido'),
  body('attachments')
    .optional()
    .isArray()
    .withMessage('Los adjuntos deben ser un arreglo'),
  handleValidationErrors
];

const markMessageAsReadValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de mensaje inválido'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA ASIGNACIONES =====
const createAssignmentValidation = [
  body('tutorId')
    .optional({ nullable: true, checkFalsy: true })
    .isUUID()
    .withMessage('ID de tutor inválido'),
  body('studentId')
    .isUUID()
    .withMessage('ID de estudiante inválido'),
  body('sessionId')
    .optional({ nullable: true, checkFalsy: true })
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('El título es requerido')
    .isLength({ min: 3, max: 200 })
    .withMessage('El título debe tener entre 3 y 200 caracteres'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La descripción es requerida')
    .isLength({ min: 10, max: 2000 })
    .withMessage('La descripción debe tener entre 10 y 2000 caracteres'),
  body('dueDate')
    .isISO8601()
    .withMessage('Fecha de entrega inválida')
    .custom((value) => {
      const date = new Date(value);
      if (date < new Date()) {
        throw new Error('La fecha de entrega debe ser futura');
      }
      return true;
    }),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Prioridad inválida'),
  body('maxGrade')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('La calificación máxima debe estar entre 0 y 100'),
  handleValidationErrors
];

const updateAssignmentValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de asignación inválido'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('El título debe tener entre 3 y 200 caracteres'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('La descripción debe tener entre 10 y 2000 caracteres'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Fecha de entrega inválida'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Prioridad inválida'),
  body('status')
    .optional()
    .isIn(['pending', 'in-progress', 'submitted', 'graded', 'late', 'cancelled'])
    .withMessage('Estado inválido'),
  handleValidationErrors
];

const submitAssignmentValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de asignación inválido'),
  body('submissionContent')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('El contenido no puede exceder 5000 caracteres'),
  body('submissionAttachments')
    .optional()
    .isArray()
    .withMessage('Los adjuntos deben ser un arreglo'),
  handleValidationErrors
];

const gradeAssignmentValidation = [
  param('id')
    .isUUID()
    .withMessage('ID de asignación inválido'),
  body('calificacion')
    .isFloat({ min: 0, max: 100 })
    .withMessage('La calificación debe estar entre 0 y 100'),
  body('comentario')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('El comentario no puede exceder 2000 caracteres'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA CALIFICACIONES =====
const createRatingValidation = [
  body('tutorId')
    .optional()
    .isUUID()
    .withMessage('ID de tutor inválido'),
  body('toUserId')
    .optional()
    .isUUID()
    .withMessage('ID de usuario inválido'),
  body('sessionId')
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación debe estar entre 1 y 5'),
  body('score')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('El score debe estar entre 1 y 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('El comentario no puede exceder 1000 caracteres'),
  body('communicationRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación de comunicación debe estar entre 1 y 5'),
  body('knowledgeRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación de conocimiento debe estar entre 1 y 5'),
  body('punctualityRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación de puntualidad debe estar entre 1 y 5'),
  body('clarityRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación de claridad debe estar entre 1 y 5'),
  body('wouldRecommend')
    .optional()
    .isBoolean()
    .withMessage('La recomendación debe ser verdadero o falso'),
  handleValidationErrors
];

const updateRatingValidation = [
  param('ratingId')
    .isUUID()
    .withMessage('ID de rating inválido'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('La calificación debe estar entre 1 y 5'),
  body('score')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('El score debe estar entre 1 y 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('El comentario no puede exceder 1000 caracteres'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA REPORTES =====
const createReportValidation = [
  body('sessionId')
    .isUUID()
    .withMessage('ID de sesión inválido'),
  body('studentId')
    .isUUID()
    .withMessage('ID de estudiante inválido'),
  body('reportType')
    .isIn(['progress', 'performance', 'behavioral', 'attendance', 'final', 'other'])
    .withMessage('Tipo de reporte inválido'),
  body('summary')
    .trim()
    .notEmpty()
    .withMessage('El resumen es requerido')
    .isLength({ max: 2000 })
    .withMessage('El resumen no puede exceder 2000 caracteres'),
  body('topicsCovered')
    .optional()
    .isArray()
    .withMessage('Los temas cubiertos deben ser un arreglo'),
  body('strengths')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Las fortalezas no pueden exceder 1000 caracteres'),
  body('areasForImprovement')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Las áreas de mejora no pueden exceder 1000 caracteres'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA NOTIFICACIONES =====
const createNotificationValidation = [
  body('userId')
    .isUUID()
    .withMessage('ID de usuario inválido'),
  body('type')
    .isIn(['session', 'payment', 'message', 'assignment', 'rating', 'report', 'reminder', 'system', 'promotion', 'alert'])
    .withMessage('Tipo de notificación inválido'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('El título es requerido')
    .isLength({ max: 200 })
    .withMessage('El título no puede exceder 200 caracteres'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('El mensaje es requerido')
    .isLength({ max: 1000 })
    .withMessage('El mensaje no puede exceder 1000 caracteres'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Prioridad inválida'),
  body('deliveryChannels')
    .optional()
    .isArray()
    .withMessage('Los canales de entrega deben ser un arreglo'),
  handleValidationErrors
];
// ===== VALIDACIONES PARA TUTOR =====
const tutorProfileValidation = [
  body('bio').optional().isLength({ max: 2000 }).withMessage('La biografía no puede exceder 2000 caracteres'),
  body('specialties').optional().isArray().withMessage('Las especialidades deben ser un arreglo'),
  body('hourlyRate').optional().isFloat({ min: 0 }).withMessage('La tarifa por hora debe ser un número mayor o igual a 0'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('El código de moneda debe tener 3 caracteres'),
  body('languages').optional().isArray().withMessage('Los idiomas deben ser un arreglo'),
  body('yearsOfExperience').optional().isInt({ min: 0, max: 100 }).withMessage('Años de experiencia inválidos'),
  handleValidationErrors
];

const tutorListValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('La página debe ser un número mayor a 0'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100'),
  query('minRating').optional().isFloat({ min: 0, max: 5 }).withMessage('minRating inválido'),
  handleValidationErrors
];

// ===== VALIDACIONES PARA STUDENT =====
const studentProfileValidation = [
  body('institution').optional().isLength({ min: 2, max: 200 }).withMessage('La institución debe tener entre 2 y 200 caracteres'),
  body('grade').optional().isLength({ max: 50 }).withMessage('Grado inválido'),
  body('bio').optional().isLength({ max: 1000 }).withMessage('La biografía no puede exceder 1000 caracteres'),
  body('interests').optional().isArray().withMessage('Los intereses deben ser un arreglo'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  // Auth
  registerValidation,
  loginValidation,
  changePasswordValidation,
  // Users
  updateProfileValidation,
  userIdValidation,
  // General
  paginationValidation,
  searchValidation,
  uuidValidation,
  emailValidation,
  // Tutor & Student validations
  tutorProfileValidation,
  tutorListValidation,
  studentProfileValidation,
  // Sessions
  createSessionValidation,
  updateSessionValidation,
  // Payments
  createPaymentValidation,
  processPaymentValidation,
  refundPaymentValidation,
  // Messages
  sendMessageValidation,
  markMessageAsReadValidation,
  // Assignments
  createAssignmentValidation,
  updateAssignmentValidation,
  submitAssignmentValidation,
  gradeAssignmentValidation,
  // Ratings
  createRatingValidation,
  updateRatingValidation,
  // Reports
  createReportValidation,
  // Notifications
  createNotificationValidation
};
