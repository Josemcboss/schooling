/**
 * Report Routes
 * Endpoints para gestionar reportes/denuncias
 */

const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const { 
  createReportValidation, 
  uuidValidation, 
  paginationValidation 
} = require('../middleware/validator');

/**
 * @swagger
 * /api/reports:
 *   post:
 *     summary: Crear un nuevo reporte
 *     description: Permite a un usuario reportar a otro por conducta inapropiada
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reportedUserId
 *               - reason
 *               - description
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *                 description: ID de la sesión relacionada (opcional)
 *               reportedUserId:
 *                 type: string
 *                 format: uuid
 *                 description: ID del usuario reportado
 *               reason:
 *                 type: string
 *                 enum: [inappropriate_behavior, harassment, spam, fake_profile, payment_issue, no_show, unprofessional, other]
 *                 description: Razón del reporte
 *               description:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 1000
 *                 description: Descripción detallada del problema
 *     responses:
 *       201:
 *         description: Reporte creado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Usuario reportado no encontrado
 */
router.post('/', authenticate, createReportValidation, (req, res) => {
  reportController.createReport(req, res);
});

/**
 * @swagger
 * /api/reports:
 *   get:
 *     summary: Obtener todos los reportes
 *     description: Retorna lista de reportes (solo administradores)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, investigating, resolved, dismissed]
 *         description: Filtrar por estado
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
 *         description: Lista de reportes
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (requiere rol admin)
 */
router.get('/', authenticate, paginationValidation, (req, res) => {
  reportController.getReports(req, res);
});

/**
 * @swagger
 * /api/reports/user/{userId}:
 *   get:
 *     summary: Obtener reportes de un usuario
 *     description: Retorna reportes relacionados a un usuario (propios si es el usuario, o todos si es admin)
 *     tags: [Reports]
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
 *         description: Lista de reportes del usuario
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 */
router.get('/user/:userId', authenticate, paginationValidation, ...uuidValidation('userId'), (req, res) => {
  reportController.getUserReports(req, res);
});

/**
 * @swagger
 * /api/reports/stats:
 *   get:
 *     summary: Obtener estadísticas de reportes
 *     description: Retorna estadísticas agregadas de reportes (solo administradores)
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas de reportes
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
 *                     total:
 *                       type: integer
 *                     byStatus:
 *                       type: object
 *                     byReason:
 *                       type: object
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (requiere rol admin)
 */
router.get('/stats', authenticate, (req, res) => {
  reportController.getReportStats(req, res);
});

/**
 * @swagger
 * /api/reports/{reportId}:
 *   put:
 *     summary: Actualizar estado de un reporte
 *     description: Permite a un administrador actualizar el estado de un reporte
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del reporte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, investigating, resolved, dismissed]
 *                 description: Nuevo estado del reporte
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Notas del administrador (opcional)
 *     responses:
 *       200:
 *         description: Reporte actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (requiere rol admin)
 *       404:
 *         description: Reporte no encontrado
 */
router.put('/:reportId', authenticate, ...uuidValidation('reportId'), (req, res) => {
  reportController.updateReportStatus(req, res);
});

module.exports = router;
