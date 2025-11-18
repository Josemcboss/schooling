/**
 * Admin Routes
 * Rutas para reportes administrativos y estadísticas del sistema
 */

const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// Todas las rutas requieren autenticación y rol de admin
router.use(authenticate);
router.use(authorize('admin'));

/**
 * @route   GET /api/admin/reports/system
 * @desc    Obtener reporte general del sistema
 * @access  Admin only
 */
router.get('/reports/system', AdminController.getSystemReport);

/**
 * @route   GET /api/admin/reports/users
 * @desc    Obtener reporte de usuarios
 * @access  Admin only
 */
router.get('/reports/users', AdminController.getUserReport);

/**
 * @route   GET /api/admin/reports/top-tutors
 * @desc    Obtener top tutores por sesiones y ratings
 * @access  Admin only
 */
router.get('/reports/top-tutors', AdminController.getTopTutors);

/**
 * @route   GET /api/admin/reports/active-users
 * @desc    Obtener usuarios activos por período
 * @access  Admin only
 */
router.get('/reports/active-users', AdminController.getActiveUsers);

/**
 * @route   GET /api/admin/reports/revenue
 * @desc    Obtener ingresos por período
 * @access  Admin only
 */
router.get('/reports/revenue', AdminController.getRevenue);

module.exports = router;
