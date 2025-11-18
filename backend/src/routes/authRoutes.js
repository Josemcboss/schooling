const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { 
  authLimiter, 
  passwordResetLimiter, 
  emailVerificationLimiter 
} = require('../middleware/rateLimiter');
const {
  registerValidation,
  loginValidation,
  emailValidation
} = require('../middleware/validator');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validator');

/**
 * @route   /api/auth
 * @desc    Rutas de autenticación y gestión de cuentas
 */

// ===== RUTAS PÚBLICAS =====

/**
 * @route   POST /api/auth/register
 * @desc    Registrar nuevo usuario
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post(
  '/register', 
  authLimiter,
  registerValidation, 
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión
 * @access  Public
 * @rateLimit 5 requests per 15 minutes
 */
router.post(
  '/login', 
  authLimiter,
  loginValidation, 
  authController.login
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Renovar access token con refresh token
 * @access  Public (requiere refresh token válido)
 */
router.post(
  '/refresh-token',
  [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token requerido'),
    handleValidationErrors
  ],
  authController.refreshToken
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Solicitar recuperación de contraseña
 * @access  Public
 * @rateLimit 3 requests per hour
 */
router.post(
  '/forgot-password',
  passwordResetLimiter,
  emailValidation,
  authController.forgotPassword
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Restablecer contraseña con token
 * @access  Public (requiere reset token)
 * @rateLimit 3 requests per hour
 */
router.post(
  '/reset-password',
  passwordResetLimiter,
  [
    body('token')
      .notEmpty()
      .withMessage('Token de reseteo requerido'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('La contraseña debe contener al menos una mayúscula, una minúscula y un número'),
    handleValidationErrors
  ],
  authController.resetPassword
);

/**
 * @route   GET /api/auth/verify-email/:token
 * @desc    Verificar email del usuario
 * @access  Public
 */
router.get(
  '/verify-email/:token',
  authController.verifyEmail
);

// ===== RUTAS PROTEGIDAS (requieren autenticación) =====

/**
 * @route   POST /api/auth/logout
 * @desc    Cerrar sesión (invalidar refresh token)
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  authController.logout
);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Reenviar email de verificación
 * @access  Private
 * @rateLimit 5 requests per hour
 */
router.post(
  '/resend-verification',
  authenticate,
  emailVerificationLimiter,
  authController.resendVerificationEmail
);

module.exports = router;
