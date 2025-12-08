const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const { errorResponse } = require('../utils/responseHandler');
const { User } = require('../models');
const logger = require('../utils/logger');

/**
 * Middleware de autenticación JWT
 * Verifica el Bearer token en el header Authorization
 * Agrega req.user con la información del usuario autenticado
 */
const authenticate = async (req, res, next) => {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      logger.warn('Intento de acceso sin token', {
        path: req.path,
        method: req.method,
        ip: req.ip
      });
      return errorResponse(res, 'Token de autenticación requerido', 401);
    }

    if (!authHeader.startsWith('Bearer ')) {
      logger.warn('Formato de token inválido', {
        path: req.path,
        authHeader: authHeader.substring(0, 20)
      });
      return errorResponse(res, 'Formato de token inválido. Use: Bearer <token>', 401);
    }

    const token = authHeader.split(' ')[1];

    if (!token || token === 'null' || token === 'undefined') {
      return errorResponse(res, 'Token no proporcionado', 401);
    }

    // Verificar y decodificar token JWT
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.secret);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        logger.warn('Token expirado', {
          expiredAt: jwtError.expiredAt
        });
        return errorResponse(res, 'Token expirado. Por favor inicia sesión nuevamente', 401);
      }
      if (jwtError.name === 'JsonWebTokenError') {
        logger.warn('Token JWT inválido', { error: jwtError.message });
        return errorResponse(res, 'Token inválido', 401);
      }
      throw jwtError;
    }

    // Verificar que el usuario existe y está activo
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'email', 'role', 'isActive', 'isEmailVerified', 'firstName', 'lastName'],
      raw: true
    });
    
    if (!user) {
      logger.warn('Token válido pero usuario no existe', { userId: decoded.userId });
      return errorResponse(res, 'Usuario no encontrado', 401);
    }

    if (!user.isActive) {
      logger.warn('Intento de acceso con cuenta desactivada', { userId: user.id });
      return errorResponse(res, 'Cuenta desactivada. Contacta al administrador', 403);
    }

    // Agregar información del usuario al request
    req.user = {
      id: user.id,
      userId: user.id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      fullName: `${user.firstName} ${user.lastName}`
    };

    // Log de acceso exitoso (solo en desarrollo)
    if (config.isDevelopment) {
      logger.debug('Usuario autenticado', {
        userId: user.id,
        role: user.role,
        path: req.path
      });
    }

    next();
  } catch (error) {
    logger.error('Error en middleware de autenticación', {
      error: error.message,
      stack: error.stack,
      path: req.path
    });
    return errorResponse(res, 'Error de autenticación', 500);
  }
};

/**
 * Middleware de autorización por roles
 * Verifica que el usuario tenga uno de los roles permitidos
 * @param {...string} roles - Lista de roles permitidos ('student', 'tutor', 'admin')
 * @returns {Function} Middleware function
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Verificar que el usuario está autenticado
    if (!req.user) {
      logger.warn('Intento de autorización sin autenticación previa', {
        path: req.path,
        method: req.method
      });
      return errorResponse(res, 'Usuario no autenticado', 401);
    }

    // Verificar que el rol del usuario está en la lista de roles permitidos
    if (!roles.includes(req.user.role)) {
      logger.warn('Acceso denegado por rol insuficiente', {
        userId: req.user.userId,
        userRole: req.user.role,
        requiredRoles: roles,
        path: req.path
      });
      return errorResponse(
        res,
        `Acceso denegado. Se requiere rol: ${roles.join(' o ')}`,
        403
      );
    }

    logger.info('Autorización exitosa', {
      userId: req.user.userId,
      role: req.user.role,
      path: req.path
    });

    next();
  };
};

/**
 * Middleware de autenticación opcional
 * Permite acceso sin token pero agrega info del usuario si existe
 * Útil para rutas públicas que pueden personalizar contenido si hay usuario
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      
      if (token && token !== 'null' && token !== 'undefined') {
        try {
          const decoded = jwt.verify(token, config.jwt.secret);
          
          const user = await User.findByPk(decoded.userId, {
            attributes: ['id', 'email', 'role', 'isActive', 'firstName', 'lastName']
          });
          
          if (user && user.isActive) {
            req.user = {
              userId: user.id,
              email: user.email,
              role: user.role,
              fullName: `${user.firstName} ${user.lastName}`
            };
            logger.debug('Usuario opcional autenticado', { userId: user.id });
          }
        } catch (error) {
          // Ignorar errores de token en auth opcional
          logger.debug('Token opcional inválido o expirado', { error: error.message });
        }
      }
    }

    next();
  } catch (error) {
    // En auth opcional, los errores no deben bloquear la petición
    logger.warn('Error en autenticación opcional', { error: error.message });
    next();
  }
};

/**
 * Middleware para verificar email verificado
 * Requiere que el usuario tenga el email verificado
 */
const requireEmailVerified = (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, 'Usuario no autenticado', 401);
  }

  if (!req.user.isEmailVerified) {
    logger.warn('Acceso denegado por email no verificado', {
      userId: req.user.userId,
      path: req.path
    });
    return errorResponse(
      res,
      'Debes verificar tu email para acceder a esta función',
      403
    );
  }

  next();
};

/**
 * Middleware para verificar que el usuario accede a sus propios recursos
 * Verifica que el userId en params coincide con el usuario autenticado
 * Los admins pueden acceder a cualquier recurso
 */
const requireOwnership = (paramName = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Usuario no autenticado', 401);
    }

    const resourceUserId = req.params[paramName] || req.body[paramName];

    // Admins pueden acceder a todo
    if (req.user.role === 'admin') {
      return next();
    }

    // Verificar ownership
    if (resourceUserId !== req.user.userId) {
      logger.warn('Intento de acceso a recurso ajeno', {
        userId: req.user.userId,
        attemptedResourceUserId: resourceUserId,
        path: req.path
      });
      return errorResponse(res, 'No tienes permiso para acceder a este recurso', 403);
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
  requireEmailVerified,
  requireOwnership
};
