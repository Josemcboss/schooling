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
 * POST /api/ratings
 * Crear una nueva calificación
 * Requiere: autenticación
 * Body: { sessionId, toUserId, score (1-5), comment? }
 */
router.post('/', authenticate, createRatingValidation, (req, res) => {
  ratingController.createRating(req, res);
});

/**
 * GET /api/ratings/user/:userId
 * Obtener todas las calificaciones de un usuario
 * Requiere: autenticación
 * Query: limit?, offset?, sortBy?, order?
 */
router.get('/user/:userId', authenticate, paginationValidation, ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserRatings(req, res);
});

/**
 * GET /api/ratings/user/:userId/average
 * Obtener promedio de calificaciones de un usuario
 * Público (no requiere autenticación)
 */
router.get('/user/:userId/average', ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserAverageRating(req, res);
});

/**
 * GET /api/ratings/session/:sessionId
 * Obtener calificación de una sesión específica
 * Requiere: autenticación
 */
router.get('/session/:sessionId', authenticate, ...uuidValidation('sessionId'), (req, res) => {
  ratingController.getSessionRating(req, res);
});

/**
 * GET /api/ratings/average/:userId
 * Obtener promedio de calificaciones de un usuario
 * Público (no requiere autenticación)
 */
router.get('/average/:userId', ...uuidValidation('userId'), (req, res) => {
  ratingController.getUserAverageRating(req, res);
});

/**
 * PUT /api/ratings/:ratingId
 * Actualizar una calificación
 * Requiere: autenticación y ser el autor
 * Body: { score?, comment? }
 */
router.put('/:ratingId', authenticate, ...uuidValidation('ratingId'), (req, res) => {
  ratingController.updateRating(req, res);
});

/**
 * DELETE /api/ratings/:ratingId
 * Eliminar una calificación
 * Requiere: autenticación y ser el autor
 */
router.delete('/:ratingId', authenticate, ...uuidValidation('ratingId'), (req, res) => {
  ratingController.deleteRating(req, res);
});

module.exports = router;
