/**
 * Notification Routes
 * Endpoints para gestión de notificaciones
 * Todas las rutas requieren autenticación
 */

const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');
const { 
  createNotificationValidation, 
  uuidValidation, 
  paginationValidation 
} = require('../middleware/validator');

// Middleware de autenticación requerido para todas las rutas
router.use(authenticate);

/**
 * GET /api/notifications
 * Obtener todas las notificaciones del usuario actual
 * Query params:
 *   - read: 'true' | 'false' (opcional)
 *   - type: notification type (opcional)
 *   - limit: 50 (por defecto)
 *   - offset: 0 (por defecto)
 */
router.get('/', paginationValidation, notificationController.getNotifications);

/**
 * GET /api/notifications/unread/count
 * Obtener cantidad de notificaciones sin leer
 */
router.get('/unread/count', notificationController.getUnreadCount);

/**
 * GET /api/notifications/stats
 * Obtener estadísticas de notificaciones
 */
router.get('/stats', notificationController.getStats);

/**
 * GET /api/notifications/:id
 * Obtener notificación específica por ID
 */
router.get('/:id', ...uuidValidation('id'), notificationController.getNotificationById);

/**
 * PATCH /api/notifications/:id/read
 * Marcar notificación como leída
 */
router.patch('/:id/read', ...uuidValidation('id'), notificationController.markAsRead);

/**
 * PATCH /api/notifications/batch/read
 * Marcar múltiples notificaciones como leídas
 * Body: { notificationIds: ['id1', 'id2', ...] }
 */
router.patch('/batch/read', notificationController.markBatchAsRead);

/**
 * PATCH /api/notifications/mark-all-read
 * Marcar todas las notificaciones como leídas
 */
router.patch('/mark-all-read', notificationController.markAllAsRead);

/**
 * DELETE /api/notifications/:id
 * Eliminar notificación específica
 */
router.delete('/:id', ...uuidValidation('id'), notificationController.deleteNotification);

/**
 * DELETE /api/notifications/batch/delete
 * Eliminar múltiples notificaciones
 * Body: { notificationIds: ['id1', 'id2', ...] }
 */
router.delete('/batch/delete', notificationController.deleteBatch);

/**
 * DELETE /api/notifications/clear-all
 * Eliminar todas las notificaciones del usuario
 */
router.delete('/clear-all', notificationController.clearAll);

/**
 * POST /api/notifications (Admin only)
 * Crear notificación manualmente (uso interno)
 * Body: { userId, type, title, message, data?, deliveryMethods? }
 */
router.post('/', createNotificationValidation, async (req, res, next) => {
  // Verificar si es admin (si existe rol de admin)
  if (req.user.role !== 'admin' && req.user.role !== 'system') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can create notifications',
      code: 'AUTH_001'
    });
  }
  next();
}, notificationController.createNotification);

module.exports = router;
