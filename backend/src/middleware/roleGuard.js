/**
 * Role Guard Middleware
 * Verifica roles de usuario para proteger rutas
 */

const logger = require('../utils/logger');

/**
 * Middleware para verificar que el usuario es un tutor
 */
const isTutor = (req, res, next) => {
  const user = req.user;

  if (!user) {
    logger.warn('Role guard: No user found in request');
    return res.status(401).json({ 
      success: false, 
      message: 'No autenticado' 
    });
  }

  if (user.role !== 'tutor' && user.role !== 'admin') {
    logger.warn(`Role guard: User ${user.userId} attempted to access tutor route with role ${user.role}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Acceso denegado. Solo tutores pueden acceder a este recurso.' 
    });
  }

  logger.debug(`Role guard: Tutor access granted for user ${user.userId}`);
  next();
};

/**
 * Middleware para verificar que el usuario es un estudiante
 */
const isStudent = (req, res, next) => {
  const user = req.user;

  if (!user) {
    logger.warn('Role guard: No user found in request');
    return res.status(401).json({ 
      success: false, 
      message: 'No autenticado' 
    });
  }

  if (user.role !== 'student' && user.role !== 'admin') {
    logger.warn(`Role guard: User ${user.userId} attempted to access student route with role ${user.role}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Acceso denegado. Solo estudiantes pueden acceder a este recurso.' 
    });
  }

  logger.debug(`Role guard: Student access granted for user ${user.userId}`);
  next();
};

/**
 * Middleware para verificar que el usuario es un administrador
 */
const isAdmin = (req, res, next) => {
  const user = req.user;

  if (!user) {
    logger.warn('Role guard: No user found in request');
    return res.status(401).json({ 
      success: false, 
      message: 'No autenticado' 
    });
  }

  if (user.role !== 'admin') {
    logger.warn(`Role guard: User ${user.userId} attempted to access admin route with role ${user.role}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Acceso denegado. Solo administradores pueden acceder a este recurso.' 
    });
  }

  logger.debug(`Role guard: Admin access granted for user ${user.userId}`);
  next();
};

/**
 * Middleware para verificar múltiples roles permitidos
 */
const hasRole = (...allowedRoles) => {
  return (req, res, next) => {
    const user = req.user;

    if (!user) {
      logger.warn('Role guard: No user found in request');
      return res.status(401).json({ 
        success: false, 
        message: 'No autenticado' 
      });
    }

    if (!allowedRoles.includes(user.role)) {
      logger.warn(`Role guard: User ${user.userId} attempted to access route with role ${user.role}. Allowed: ${allowedRoles.join(', ')}`);
      return res.status(403).json({ 
        success: false, 
        message: `Acceso denegado. Roles permitidos: ${allowedRoles.join(', ')}` 
      });
    }

    logger.debug(`Role guard: Access granted for user ${user.userId} with role ${user.role}`);
    next();
  };
};

module.exports = {
  isTutor,
  isStudent,
  isAdmin,
  hasRole
};
