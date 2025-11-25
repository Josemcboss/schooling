const rateLimit = require('express-rate-limit');
const config = require('../config/environment');
const logger = require('../utils/logger');

/**
 * Rate limiter general para toda la API
 * Limita las peticiones por IP
 */
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs, // 15 minutos por defecto
  max: config.rateLimit.maxRequests, // 100 peticiones por defecto
  message: {
    success: false,
    message: 'Demasiadas peticiones desde esta IP, por favor intenta más tarde',
    retryAfter: 'Consulta el header Retry-After'
  },
  standardHeaders: true, // Retorna info en headers `RateLimit-*`
  legacyHeaders: false, // Deshabilita headers `X-RateLimit-*`
  // Función para generar la key (por IP por defecto)
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress;
  },
  // Handler cuando se excede el límite
  handler: (req, res) => {
    logger.warn('Rate limit excedido', {
      ip: req.ip,
      path: req.path,
      method: req.method
    });
    res.status(429).json({
      success: false,
      message: 'Demasiadas peticiones. Por favor intenta más tarde.',
      retryAfter: req.rateLimit.resetTime
    });
  },
  // Skip rate limiting en desarrollo si se desea
  skip: (req) => {
    // Opcional: no aplicar rate limiting en desarrollo
    // return config.isDevelopment;
    return false;
  }
});

/**
 * Rate limiter estricto para autenticación
 * Previene ataques de fuerza bruta en login/registro
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: config.env === 'production' ? 5 : 100, // 5 en producción, 100 en desarrollo
  skipSuccessfulRequests: true, // No contar peticiones exitosas
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Por favor intenta en 15 minutos',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Limitar por IP y email si está disponible
    const email = req.body?.email || '';
    return `${req.ip}-${email}`;
  },
  handler: (req, res) => {
    logger.warn('Rate limit de autenticación excedido', {
      ip: req.ip,
      email: req.body?.email,
      path: req.path
    });
    res.status(429).json({
      success: false,
      message: 'Demasiados intentos fallidos. Por seguridad, espera 15 minutos antes de intentar nuevamente.',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

/**
 * Rate limiter para creación de recursos
 * Previene spam de creación de contenido
 */
const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 20, // 20 creaciones por hora
  message: {
    success: false,
    message: 'Has alcanzado el límite de creación de recursos por hora',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Limitar por usuario autenticado si existe, sino por IP
    return req.user?.userId || req.ip;
  },
  handler: (req, res) => {
    logger.warn('Rate limit de creación excedido', {
      userId: req.user?.userId,
      ip: req.ip,
      path: req.path
    });
    res.status(429).json({
      success: false,
      message: 'Has alcanzado el límite de creación de recursos. Intenta más tarde.',
    });
  }
});

/**
 * Rate limiter para mensajes/chat
 * Previene spam en el sistema de mensajería
 */
const messageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 30, // 30 mensajes por minuto
  message: {
    success: false,
    message: 'Estás enviando mensajes demasiado rápido. Espera un momento.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user?.userId || req.ip;
  },
  handler: (req, res) => {
    logger.warn('Rate limit de mensajes excedido', {
      userId: req.user?.userId,
      ip: req.ip
    });
    res.status(429).json({
      success: false,
      message: 'Estás enviando mensajes demasiado rápido. Por favor espera un momento.',
    });
  }
});

/**
 * Rate limiter para subida de archivos
 * Previene abuso de uploads
 */
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 50, // 50 uploads por hora
  message: {
    success: false,
    message: 'Has alcanzado el límite de subida de archivos por hora',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user?.userId || req.ip;
  }
});

/**
 * Rate limiter para recuperación de contraseña
 * Previene abuso del sistema de recuperación
 */
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // 10 intentos por 15 minutos (aumentado para desarrollo)
  message: {
    success: false,
    message: 'Demasiadas solicitudes de recuperación de contraseña. Intenta en 15 minutos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = req.body?.email || '';
    return `${req.ip}-${email}`;
  },
  handler: (req, res) => {
    logger.warn('Rate limit de recuperación de contraseña excedido', {
      ip: req.ip,
      email: req.body?.email,
      path: req.path
    });
    res.status(429).json({
      success: false,
      message: 'Demasiadas solicitudes de recuperación. Por seguridad, intenta más tarde.',
    });
  }
});

/**
 * Rate limiter para verificación de email
 */
const emailVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // 5 intentos por hora
  message: {
    success: false,
    message: 'Demasiadas solicitudes de verificación de email',
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Rate limiter flexible
 * Permite configurar límites personalizados
 */
const createCustomLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,
    max = 100,
    message = 'Demasiadas peticiones',
    skipSuccessfulRequests = false,
    keyGenerator = (req) => req.ip
  } = options;

  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    keyGenerator,
    handler: (req, res) => {
      logger.warn('Rate limit personalizado excedido', {
        limit: max,
        windowMs,
        ip: req.ip,
        path: req.path
      });
      res.status(429).json({
        success: false,
        message,
      });
    }
  });
};

module.exports = {
  apiLimiter,
  authLimiter,
  createLimiter,
  messageLimiter,
  uploadLimiter,
  passwordResetLimiter,
  emailVerificationLimiter,
  createCustomLimiter
};
