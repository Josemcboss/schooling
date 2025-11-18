/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Obtener todas las notificaciones del usuario
 *     description: Lista las notificaciones del usuario actual con soporte para filtros y paginación
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: query
 *         name: read
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de lectura (true/false)
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [session, payment, message, assignment, rating, report, reminder, system, promotion, alert]
 *         description: Filtrar por tipo de notificación
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Cantidad de items por página
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Offset para paginación
 *     responses:
 *       200:
 *         description: Lista de notificaciones obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotificationList'
 *       401:
 *         description: No autenticado
 *       500:
 *         description: Error del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 *   post:
 *     summary: Crear notificación (solo admin)
 *     description: Crea una nueva notificación para un usuario específico. Solo disponible para admins.
 *     tags:
 *       - Notificaciones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *                 description: ID del usuario destinatario
 *               type:
 *                 type: string
 *                 enum: [session, payment, message, assignment, rating, report, reminder, system, promotion, alert]
 *                 description: Tipo de notificación
 *               title:
 *                 type: string
 *                 maxLength: 200
 *                 description: Título de la notificación
 *               message:
 *                 type: string
 *                 description: Mensaje detallado
 *               deliveryMethods:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [system, email, push]
 *                 description: Canales de entrega
 *             required:
 *               - userId
 *               - type
 *               - title
 *               - message
 *     responses:
 *       201:
 *         description: Notificación creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       400:
 *         description: Validación fallida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Solo admins pueden crear notificaciones
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/unread/count:
 *   get:
 *     summary: Obtener cantidad de notificaciones sin leer
 *     description: Retorna el número de notificaciones sin leer del usuario actual
 *     tags:
 *       - Notificaciones
 *     responses:
 *       200:
 *         description: Contador de notificaciones sin leer
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnreadCount'
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/stats:
 *   get:
 *     summary: Obtener estadísticas de notificaciones
 *     description: Retorna estadísticas sobre las notificaciones del usuario (total, sin leer, por tipo)
 *     tags:
 *       - Notificaciones
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotificationStats'
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/{id}:
 *   get:
 *     summary: Obtener notificación por ID
 *     description: Obtiene los detalles de una notificación específica
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Notificación no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 *   delete:
 *     summary: Eliminar notificación
 *     description: Elimina una notificación específica del usuario actual
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Notificación no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Marcar notificación como leída
 *     description: Marca una notificación específica como leída
 *     tags:
 *       - Notificaciones
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la notificación
 *     responses:
 *       200:
 *         description: Notificación marcada como leída
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Notificación no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/notifications/batch/read:
 *   patch:
 *     summary: Marcar múltiples notificaciones como leídas
 *     description: Marca varias notificaciones como leídas en una sola operación (batch)
 *     tags:
 *       - Notificaciones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notificationIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *                 description: Array de IDs de notificaciones
 *             required:
 *               - notificationIds
 *     responses:
 *       200:
 *         description: Notificaciones marcadas como leídas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated:
 *                       type: integer
 *                     total:
 *                       type: integer
 *       400:
 *         description: Validación fallida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/mark-all-read:
 *   patch:
 *     summary: Marcar todas las notificaciones como leídas
 *     description: Marca todas las notificaciones del usuario como leídas
 *     tags:
 *       - Notificaciones
 *     responses:
 *       200:
 *         description: Todas las notificaciones marcadas como leídas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     updated:
 *                       type: integer
 *                     message:
 *                       type: string
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/batch/delete:
 *   delete:
 *     summary: Eliminar múltiples notificaciones
 *     description: Elimina varias notificaciones en una sola operación (batch)
 *     tags:
 *       - Notificaciones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notificationIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *                 description: Array de IDs de notificaciones
 *             required:
 *               - notificationIds
 *     responses:
 *       200:
 *         description: Notificaciones eliminadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted:
 *                       type: integer
 *                     total:
 *                       type: integer
 *       400:
 *         description: Validación fallida
 *       401:
 *         description: No autenticado
 *
 * /api/notifications/clear-all:
 *   delete:
 *     summary: Eliminar todas las notificaciones
 *     description: Elimina todas las notificaciones del usuario actual
 *     tags:
 *       - Notificaciones
 *     responses:
 *       200:
 *         description: Todas las notificaciones eliminadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted:
 *                       type: integer
 *                     message:
 *                       type: string
 *       401:
 *         description: No autenticado
 */

// Este archivo contiene solo la documentación Swagger en JSDoc
module.exports = {};
