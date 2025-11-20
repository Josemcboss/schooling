/**
 * Rating Routes
 * Endpoints para gestionar calificaciones
 */

const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { authenticate } = require('../middleware/auth');
const { createRatingValidation, uuidValidation, paginationValidation } = require('../middleware/validator');

/**
 * @swagger
 * /api/ratings:
 *   post:
 *     summary: Crear una nueva calificación
 *     description: Permite a un usuario calificar a otro después de una sesión completada
 *     tags: [Ratings]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - toUserId
 *               - score
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *                 description: ID de la sesión completada
 *               toUserId:
 *                 type: string
 *                 format: uuid
 *                 description: ID del usuario a calificar
 *               score:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Puntuación de 1 a 5 estrellas
 *               comment:
 *                 type: string
 *                 maxLength: 500
 *                 description: Comentario opcional sobre la calificación
 *     responses:
 *       201:
 *         description: Calificación creada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Sesión o usuario no encontrado
 */
router.post('/', authenticate, createRatingValidation, (req, res) => {
  ratingController.createRating(req, res);
});

/**
 * @swagger
 * /api/ratings/user/{userId}:
 *   get:
 *     summary: Obtener calificaciones de un usuario
 *     description: Retorna todas las calificaciones recibidas por un usuario específico
 *     tags: [Ratings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del usuario
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Número de resultados por página
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Número de resultados a omitir
 *     responses:
 *       200:
 *         description: Lista de calificaciones
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/user/:userId', authenticate, paginationValidation, ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserRatings(req, res);
});

/**
 * @swagger
 * /api/ratings/user/{userId}/average:
 *   get:
 *     summary: Obtener promedio de calificaciones
 *     description: Retorna el promedio de calificaciones de un usuario (público)
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Promedio de calificaciones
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
 *                     average:
 *                       type: number
 *                       format: float
 *                     count:
 *                       type: integer
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/user/:userId/average', ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserAverageRating(req, res);
});

/**
 * @swagger
 * /api/ratings/session/{sessionId}:
 *   get:
 *     summary: Obtener calificación de una sesión
 *     description: Retorna la calificación asociada a una sesión específica
 *     tags: [Ratings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la sesión
 *     responses:
 *       200:
 *         description: Calificación de la sesión
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Sesión o calificación no encontrada
 */
router.get('/session/:sessionId', authenticate, ...uuidValidation('sessionId'), (req, res) => {
  ratingController.getSessionRating(req, res);
});

/**
 * @swagger
 * /api/ratings/average/{userId}:
 *   get:
 *     summary: Obtener promedio de calificaciones (alias)
 *     description: Retorna el promedio de calificaciones de un usuario (público)
 *     tags: [Ratings]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Promedio de calificaciones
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
 *                     average:
 *                       type: number
 *                       format: float
 *                     count:
 *                       type: integer
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/average/:userId', ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserAverageRating(req, res);
});

/**
 * @swagger
 * /api/ratings/{ratingId}:
 *   put:
 *     summary: Actualizar una calificación
 *     description: Permite al autor actualizar su calificación
 *     tags: [Ratings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ratingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la calificación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               score:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Nueva puntuación
 *               comment:
 *                 type: string
 *                 maxLength: 500
 *                 description: Nuevo comentario
 *     responses:
 *       200:
 *         description: Calificación actualizada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (no es el autor)
 *       404:
 *         description: Calificación no encontrada
 */
router.put('/:ratingId', authenticate, ...uuidValidation('ratingId'), (req, res) => {
  ratingController.updateRating(req, res);
});

/**
 * @swagger
 * /api/ratings/{ratingId}:
 *   delete:
 *     summary: Eliminar una calificación
 *     description: Permite al autor eliminar su calificación
 *     tags: [Ratings]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: ratingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la calificación
 *     responses:
 *       200:
 *         description: Calificación eliminada exitosamente
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (no es el autor)
 *       404:
 *         description: Calificación no encontrada
 */
router.delete('/:ratingId', authenticate, ...uuidValidation('ratingId'), (req, res) => {
  ratingController.deleteRating(req, res);
});

module.exports = router;
