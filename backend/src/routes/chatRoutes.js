/**
 * Chat Routes
 * Rutas para operaciones de chat y mensajes
 */

const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');
const { 
  sendMessageValidation, 
  uuidValidation, 
  paginationValidation 
} = require('../middleware/validator');
const multer = require('multer');
const path = require('path');

// Configuración de multer para uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads/chat'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    // Permitir ciertos tipos de archivo
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido'), false);
    }
  }
});

// Middleware de autenticación (todas las rutas requieren estar autenticado)
router.use(authenticate);

/**
 * @route   GET /api/chat/conversations
 * @desc    Obtener conversaciones del usuario autenticado
 * @access  Private
 */
router.get('/conversations', paginationValidation, chatController.getConversations);

/**
 * @route   GET /api/chat/messages/:userId
 * @desc    Obtener historial de mensajes con un usuario específico
 * @access  Private
 * @param   {string} userId - ID del otro usuario
 * @query   {number} limit - Número de mensajes (default: 50)
 * @query   {number} offset - Offset para paginación (default: 0)
 */
router.get('/messages/:userId', paginationValidation, ...uuidValidation('userId'), chatController.getMessages);

/**
 * @route   POST /api/chat/messages
 * @desc    Enviar un mensaje
 * @access  Private
 * @body    {string} receiverId - ID del receptor
 * @body    {string} content - Contenido del mensaje
 * @body    {string} fileUrl - (opcional) URL del archivo
 * @body    {string} fileName - (opcional) Nombre del archivo
 * @body    {number} fileSize - (opcional) Tamaño del archivo
 * @body    {string} fileMimeType - (opcional) Tipo MIME del archivo
 */
router.post('/messages', sendMessageValidation, chatController.sendMessage);

/**
 * @route   PUT /api/chat/messages/:id/read
 * @desc    Marcar un mensaje como leído
 * @access  Private
 */
router.put('/messages/:id/read', ...uuidValidation('id'), chatController.markMessageAsRead);

/**
 * @route   DELETE /api/chat/messages/:id
 * @desc    Eliminar un mensaje
 * @access  Private
 */
router.delete('/messages/:id', ...uuidValidation('id'), chatController.deleteMessage);

/**
 * @route   POST /api/chat/upload
 * @desc    Subir archivo para chat (máx 5MB)
 * @access  Private
 * @body    {file} file - Archivo a subir
 */
router.post('/upload', upload.single('file'), chatController.uploadFile);

// Manejo de errores de multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'FILE_TOO_LARGE') {
      return res.status(413).json({
        success: false,
        message: 'Archivo demasiado grande. Máximo 5MB.'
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
