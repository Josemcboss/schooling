/**
 * Report Routes
 * Endpoints para gestionar reportes/denuncias
 */

const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

/**
 * POST /api/reports
 * Crear un nuevo reporte
 * Requiere: autenticación
 * Body: { sessionId?, reportedUserId, reason, description }
 */
router.post('/', authenticate, (req, res) => {
  reportController.createReport(req, res);
});

/**
 * GET /api/reports
 * Obtener todos los reportes (solo admin)
 * Requiere: autenticación + rol admin
 * Query: status?, limit?, offset?, sortBy?, order?
 */
router.get('/', authenticate, (req, res) => {
  reportController.getReports(req, res);
});

/**
 * GET /api/reports/user/:userId
 * Obtener reportes de un usuario (propios o como admin)
 * Requiere: autenticación
 * Query: limit?, offset?
 */
router.get('/user/:userId', authenticate, (req, res) => {
  reportController.getUserReports(req, res);
});

/**
 * GET /api/reports/stats
 * Obtener estadísticas de reportes (solo admin)
 * Requiere: autenticación + rol admin
 */
router.get('/stats', authenticate, (req, res) => {
  reportController.getReportStats(req, res);
});

/**
 * PUT /api/reports/:reportId
 * Actualizar estado de un reporte (solo admin)
 * Requiere: autenticación + rol admin
 * Body: { status, notes? }
 */
router.put('/:reportId', authenticate, (req, res) => {
  reportController.updateReportStatus(req, res);
});

module.exports = router;
