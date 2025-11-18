const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const { param } = require('express-validator');
const {
  sendMessageValidation,
  paginationValidation,
  uuidValidation,
  handleValidationErrors
} = require('../middleware/validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/messages');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Allow images, documents, audio, video
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'audio/mpeg',
    'audio/wav',
    'video/mp4',
    'video/webm'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * POST /api/messages - Send a message
 * Auth: Required
 * Body: { receiverId, content, messageType?, sessionId?, attachments? }
 */
router.post(
  '/',
  authenticate,
  sendMessageValidation,
  handleValidationErrors,
  messageController.sendMessage
);

/**
 * GET /api/messages/conversations - Get user's conversations
 * Auth: Required
 * Query: { page?, limit? }
 */
router.get(
  '/conversations',
  authenticate,
  paginationValidation,
  handleValidationErrors,
  messageController.getConversations
);

/**
 * GET /api/messages/conversation/:userId - Get conversation with specific user
 * Auth: Required
 * Params: { userId }
 * Query: { page?, limit? }
 */
router.get(
  '/conversation/:userId',
  authenticate,
  param('userId').isUUID().withMessage('ID de usuario inválido'),
  paginationValidation,
  handleValidationErrors,
  messageController.getConversationWith
);

/**
 * PUT /api/messages/:id/read - Mark message as read
 * Auth: Required
 * Params: { id }
 */
router.put(
  '/:id/read',
  authenticate,
  param('id').isUUID().withMessage('ID de mensaje inválido'),
  handleValidationErrors,
  messageController.markAsRead
);

/**
 * PUT /api/messages/conversation/:userId/read-all - Mark all messages from user as read
 * Auth: Required
 * Params: { userId }
 */
router.put(
  '/conversation/:userId/read-all',
  authenticate,
  param('userId').isUUID().withMessage('ID de usuario inválido'),
  handleValidationErrors,
  messageController.markAllAsRead
);

/**
 * DELETE /api/messages/:id - Delete message
 * Auth: Required (sender or admin)
 * Params: { id }
 */
router.delete(
  '/:id',
  authenticate,
  param('id').isUUID().withMessage('ID de mensaje inválido'),
  handleValidationErrors,
  messageController.deleteMessage
);

/**
 * POST /api/messages/upload - Upload file attachment
 * Auth: Required
 * Body: multipart/form-data with 'attachment' field
 */
router.post(
  '/upload',
  authenticate,
  upload.single('attachment'),
  messageController.uploadAttachment
);

/**
 * GET /api/messages/unread/count - Get unread message count
 * Auth: Required
 */
router.get(
  '/unread/count',
  authenticate,
  messageController.getUnreadCount
);

/**
 * GET /api/messages/session/:sessionId - Get messages for a session
 * Auth: Required
 * Params: { sessionId }
 */
router.get(
  '/session/:sessionId',
  authenticate,
  param('sessionId').isUUID().withMessage('ID de sesión inválido'),
  handleValidationErrors,
  messageController.getSessionMessages
);

module.exports = router;
