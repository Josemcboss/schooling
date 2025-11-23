const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, Student, Tutor, Parent } = require('../models');
const { stripeHelpers } = require('../config/stripe');
const config = require('../config/environment');
const logger = require('../utils/logger');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const emailService = require('../utils/emailService');

/**
 * AuthController - Maneja toda la autenticación y autorización
 * 
 * Endpoints:
 * - POST /api/auth/register - Registro de usuario
 * - POST /api/auth/login - Inicio de sesión
 * - POST /api/auth/refresh-token - Renovar access token
 * - POST /api/auth/forgot-password - Solicitar recuperación de contraseña
 * - POST /api/auth/reset-password - Restablecer contraseña con token
 * - GET /api/auth/verify-email/:token - Verificar email
 * - POST /api/auth/logout - Cerrar sesión
 */

class AuthController {
  /**
   * @route POST /api/auth/register
   * @desc Registrar nuevo usuario
   * @access Public
   * 
   * @body {string} email - Email del usuario (único)
   * @body {string} password - Contraseña (min 6 chars, mayúscula, minúscula, número)
   * @body {string} firstName - Nombre
   * @body {string} lastName - Apellido
   * @body {string} [role=student] - Rol (student/tutor)
   * @body {string} [phoneNumber] - Teléfono (opcional)
   * 
   * @returns {201} Usuario creado con token temporal
   * @returns {400} Email ya registrado o validación fallida
   * @returns {500} Error del servidor
   */
  async register(req, res) {
    try {
      const { email, password, firstName, lastName, role, phoneNumber, avatar, parentEmail } = req.body;

      // Verificar si el usuario ya existe
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return errorResponse(res, 'El email ya está registrado', 400);
      }

      // Hash de la contraseña (12 rounds)
      const hashedPassword = await bcrypt.hash(password, 12);

      // Generar token de verificación de email (aleatorio y seguro)
      const emailVerificationToken = crypto.randomBytes(32).toString('hex');
      const emailVerificationExpires = new Date(Date.now() + config.tokens.emailVerification);

      // Crear cliente en Stripe (para pagos futuros)
      let stripeCustomerId = null;
      try {
        const stripeCustomer = await stripeHelpers.createCustomer(
          email,
          `${firstName} ${lastName}`,
          { role: role || 'student' }
        );
        stripeCustomerId = stripeCustomer.id;
        logger.info(`Stripe customer created: ${stripeCustomerId} for ${email}`);
      } catch (stripeError) {
        logger.error('Error creating Stripe customer:', stripeError);
        // No detenemos el registro si Stripe falla
      }

      // Crear usuario en base de datos
      const user = await User.create({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phoneNumber,
        role: role || 'student',
        avatar, // Guardar avatar (URL o Base64)
        stripeCustomerId,
        emailVerificationToken,
        emailVerificationExpires,
        isEmailVerified: false,
        isActive: true
      });

      // Crear perfil extendido según el rol
      if (user.role === 'student') {
        let parentId = null;
        
        // Si se proporcionó un email de padre, intentar vincular
        if (parentEmail) {
          try {
            const parentUser = await User.findOne({ 
              where: { email: parentEmail },
              include: [{ model: Parent, as: 'parentProfile' }]
            });
            
            if (parentUser && parentUser.parentProfile) {
              parentId = parentUser.parentProfile.id;
              logger.info(`Linking student ${user.id} to parent ${parentId}`);
            } else {
              logger.warn(`Parent email provided ${parentEmail} but no parent profile found`);
            }
          } catch (linkError) {
            logger.error('Error linking parent:', linkError);
          }
        }

        await Student.create({
          userId: user.id,
          institution: null,
          grade: null,
          parentId: parentId
        });
        logger.info(`Student profile created for user ${user.id}`);
      } else if (user.role === 'tutor') {
        await Tutor.create({
          userId: user.id,
          bio: null,
          hourlyRate: 0,
          currency: 'USD',
          totalRatings: 0,
          totalSessions: 0,
          rating: 0
        });
        logger.info(`Tutor profile created for user ${user.id}`);
      } else if (user.role === 'parent') {
        await Parent.create({
          userId: user.id
        });
        logger.info(`Parent profile created for user ${user.id}`);
      }

      // Enviar email de verificación
      try {
        await emailService.sendVerificationEmail(email, firstName, emailVerificationToken);
        logger.info(`Verification email sent to ${email}`);
      } catch (emailError) {
        logger.error('Error sending verification email:', emailError);
        // No detenemos el registro si el email falla
      }

      // Generar JWT temporal (válido por 24h pero con email no verificado)
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role, emailVerified: false },
        config.jwt.secret,
        { expiresIn: '24h' }
      );

      // Preparar respuesta (sin password)
      const userResponse = user.toJSON();
      delete userResponse.password;
      delete userResponse.emailVerificationToken;
      delete userResponse.resetPasswordToken;

      logger.info(`User registered successfully: ${email} (ID: ${user.id})`);

      return successResponse(res, 'Usuario registrado exitosamente. Por favor verifica tu email.', {
        user: userResponse,
        token,
        message: 'Te hemos enviado un email de verificación. Por favor revisa tu bandeja de entrada.'
      }, 201);
    } catch (error) {
      logger.error('Error in register:', error);
      return errorResponse(res, 'Error al registrar usuario', 500);
    }
  }

  /**
   * @route POST /api/auth/login
   * @desc Iniciar sesión
   * @access Public
   * 
   * @body {string} email - Email del usuario
   * @body {string} password - Contraseña
   * 
   * @returns {200} Login exitoso con tokens
   * @returns {401} Credenciales inválidas
   * @returns {403} Cuenta desactivada o email no verificado
   * @returns {500} Error del servidor
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Buscar usuario con perfil relacionado
      const user = await User.findOne({ 
        where: { email },
        include: [
          { model: Student, as: 'studentProfile' },
          { model: Tutor, as: 'tutorProfile' }
        ]
      });

      if (!user) {
        logger.warn(`Login attempt with non-existent email: ${email}`);
        return errorResponse(res, 'Credenciales inválidas', 400);
      }

      // Verificar contraseña
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        logger.warn(`Failed login attempt for ${email}: invalid password`);
        return errorResponse(res, 'Credenciales inválidas', 400);
      }

      // Verificar si está activo
      if (!user.isActive) {
        logger.warn(`Login attempt with inactive account: ${email}`);
        return errorResponse(res, 'Cuenta desactivada. Contacta a soporte.', 403);
      }

      // Advertencia si email no verificado (pero permitir login)
      const emailWarning = !user.isEmailVerified 
        ? 'Tu email aún no ha sido verificado. Algunas funciones pueden estar limitadas.' 
        : null;

      // Actualizar último login
      await user.update({ lastLoginAt: new Date() });

      // Generar access token (corta duración)
      const accessToken = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role,
          emailVerified: user.isEmailVerified 
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn } // 24h
      );

      // Generar refresh token (larga duración)
      const refreshToken = jwt.sign(
        { userId: user.id, type: 'refresh' },
        config.jwt.refreshSecret,
        { expiresIn: config.jwt.refreshExpiresIn } // 7 días
      );

      // Preparar respuesta (sin datos sensibles)
      const userResponse = user.toJSON();
      delete userResponse.password;
      delete userResponse.emailVerificationToken;
      delete userResponse.resetPasswordToken;
      delete userResponse.emailVerificationExpires;
      delete userResponse.resetPasswordExpires;

      logger.info(`User logged in successfully: ${email} (ID: ${user.id})`);

      return successResponse(res, 'Login exitoso', {
        user: userResponse,
        accessToken,
        refreshToken,
        expiresIn: config.jwt.expiresIn,
        ...(emailWarning && { warning: emailWarning })
      });
    } catch (error) {
      logger.error('Error in login:', error);
      return errorResponse(res, 'Error al iniciar sesión', 500);
    }
  }

  /**
   * @route POST /api/auth/refresh-token
   * @desc Renovar access token usando refresh token
   * @access Public (requiere refresh token)
   * 
   * @body {string} refreshToken - Refresh token válido
   * 
   * @returns {200} Nuevo access token
   * @returns {401} Refresh token inválido o expirado
   * @returns {403} Usuario inactivo
   * @returns {500} Error del servidor
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return errorResponse(res, 'Refresh token requerido', 400);
      }

      // Verificar refresh token
      let decoded;
      try {
        decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
      } catch (error) {
        logger.warn('Invalid refresh token attempt');
        return errorResponse(res, 'Refresh token inválido o expirado', 401);
      }

      // Validar tipo de token
      if (decoded.type !== 'refresh') {
        return errorResponse(res, 'Token inválido', 401);
      }

      // Buscar usuario
      const user = await User.findByPk(decoded.userId, {
        attributes: ['id', 'email', 'role', 'isActive', 'isEmailVerified']
      });

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      if (!user.isActive) {
        return errorResponse(res, 'Cuenta desactivada', 403);
      }

      // Generar nuevo access token
      const newAccessToken = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role,
          emailVerified: user.isEmailVerified 
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      logger.info(`Access token refreshed for user ${user.id}`);

      return successResponse(res, 'Token renovado exitosamente', {
        accessToken: newAccessToken,
        expiresIn: config.jwt.expiresIn
      });
    } catch (error) {
      logger.error('Error in refreshToken:', error);
      return errorResponse(res, 'Error al renovar token', 500);
    }
  }

  /**
   * @route POST /api/auth/forgot-password
   * @desc Solicitar recuperación de contraseña
   * @access Public
   * 
   * @body {string} email - Email del usuario
   * 
   * @returns {200} Email enviado (siempre devuelve 200 por seguridad)
   * @returns {500} Error del servidor
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      // Buscar usuario
      const user = await User.findOne({ where: { email } });

      // Por seguridad, siempre devolvemos éxito (no revelar si email existe)
      if (!user) {
        logger.info(`Password reset requested for non-existent email: ${email}`);
        return successResponse(res, 'Si el email existe, recibirás instrucciones para resetear tu contraseña.');
      }

      // Generar token de reseteo (seguro y aleatorio)
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
      const resetPasswordExpires = new Date(Date.now() + config.tokens.passwordReset); // 1 hora

      // Guardar token en usuario
      await user.update({
        resetPasswordToken,
        resetPasswordExpires
      });

      // Enviar email de recuperación
      try {
        await emailService.sendPasswordResetEmail(email, user.firstName, resetToken);
        logger.info(`Password reset email sent to ${email}`);
      } catch (emailError) {
        logger.error('Error sending password reset email:', emailError);
        // Eliminar token si email falla
        await user.update({
          resetPasswordToken: null,
          resetPasswordExpires: null
        });
        return errorResponse(res, 'Error al enviar email de recuperación. Intenta nuevamente.', 500);
      }

      return successResponse(res, 'Si el email existe, recibirás instrucciones para resetear tu contraseña.');
    } catch (error) {
      logger.error('Error in forgotPassword:', error);
      return errorResponse(res, 'Error al procesar solicitud', 500);
    }
  }

  /**
   * @route POST /api/auth/reset-password
   * @desc Restablecer contraseña con token
   * @access Public (requiere reset token)
   * 
   * @body {string} token - Token de reseteo (del email)
   * @body {string} password - Nueva contraseña
   * 
   * @returns {200} Contraseña actualizada
   * @returns {400} Token inválido o expirado
   * @returns {500} Error del servidor
   */
  async resetPassword(req, res) {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        return errorResponse(res, 'Token y contraseña son requeridos', 400);
      }

      logger.info(`Reset password attempt with token: ${token.substring(0, 10)}...`);

      // Hash del token para comparar
      const resetPasswordToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

      logger.info(`Hashed token for DB lookup: ${resetPasswordToken.substring(0, 10)}...`);

      // Buscar usuario con token válido y no expirado
      const user = await User.findOne({
        where: {
          resetPasswordToken,
          resetPasswordExpires: {
            [require('sequelize').Op.gt]: new Date()
          }
        }
      });

      if (!user) {
        logger.warn(`Password reset attempt with invalid or expired token: ${token.substring(0, 10)}...`);
        return errorResponse(res, 'Token inválido o expirado', 400);
      }

      // Hash de la nueva contraseña
      const hashedPassword = await bcrypt.hash(password, 12);

      // Actualizar contraseña y limpiar tokens
      await user.update({
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null
      });

      // Enviar email de confirmación
      try {
        await emailService.sendPasswordChangedEmail(user.email, user.firstName);
        logger.info(`Password changed confirmation email sent to ${user.email}`);
      } catch (emailError) {
        logger.error('Error sending password changed email:', emailError);
        // No detenemos el proceso si el email falla
      }

      logger.info(`Password reset successfully for user ${user.id}`);

      return successResponse(res, 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.');
    } catch (error) {
      logger.error('Error in resetPassword:', error);
      return errorResponse(res, 'Error al restablecer contraseña', 500);
    }
  }

  /**
   * @route GET /api/auth/verify-email/:token
   * @desc Verificar email del usuario
   * @access Public
   * 
   * @param {string} token - Token de verificación (del email)
   * 
   * @returns {200} Email verificado
   * @returns {400} Token inválido o expirado
   * @returns {500} Error del servidor
   */
  async verifyEmail(req, res) {
    try {
      const { token: verificationToken } = req.params;

      if (!verificationToken) {
        return errorResponse(res, 'Token de verificación requerido', 400);
      }

      // Buscar usuario con token válido y no expirado
      const user = await User.findOne({
        where: {
          emailVerificationToken: verificationToken,
          emailVerificationExpires: {
            [require('sequelize').Op.gt]: new Date()
          }
        }
      });

      if (!user) {
        logger.warn('Email verification attempt with invalid or expired token');
        return errorResponse(res, 'Token de verificación inválido o expirado', 400);
      }

      // Verificar si ya estaba verificado
      if (user.isEmailVerified) {
        logger.info(`Email already verified for user ${user.id}`);
        return successResponse(res, 'Email ya estaba verificado');
      }

      // Marcar email como verificado
      await user.update({
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null
      });

      // Enviar email de bienvenida
      try {
        await emailService.sendWelcomeEmail(user.email, user.firstName, user.role);
        logger.info(`Welcome email sent to ${user.email}`);
      } catch (emailError) {
        logger.error('Error sending welcome email:', emailError);
        // No detenemos el proceso si el email falla
      }

      logger.info(`Email verified successfully for user ${user.id}`);

      // Generar nuevo token con email verificado
      const accessToken = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role,
          emailVerified: true 
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      return successResponse(res, '¡Email verificado exitosamente! Ya puedes usar todas las funcionalidades.', {
        token: accessToken,
        emailVerified: true
      });
    } catch (error) {
      logger.error('Error in verifyEmail:', error);
      return errorResponse(res, 'Error al verificar email', 500);
    }
  }

  /**
   * @route POST /api/auth/logout
   * @desc Cerrar sesión (invalidar refresh token)
   * @access Private
   * 
   * @header {string} Authorization - Bearer token
   * 
   * @returns {200} Logout exitoso
   * @returns {401} No autenticado
   * @returns {500} Error del servidor
   * 
   * NOTA: En una implementación completa, deberías almacenar
   * refresh tokens en una lista negra (blacklist) o en Redis.
   * Por ahora, solo confirmamos el logout del lado del cliente.
   */
  async logout(req, res) {
    try {
      // El usuario viene del middleware authenticate
      const userId = req.user.id;

      // Actualizar último logout (opcional)
      await User.update(
        { lastLogoutAt: new Date() },
        { where: { id: userId } }
      );

      logger.info(`User logged out: ${userId}`);

      // En una implementación completa con Redis:
      // - Agregar refresh token a blacklist
      // - Invalidar todos los tokens activos si se desea
      // await redisClient.sadd(`blacklist:${userId}`, refreshToken);

      return successResponse(res, 'Logout exitoso', {
        message: 'Sesión cerrada correctamente. Por favor elimina el token del cliente.'
      });
    } catch (error) {
      logger.error('Error in logout:', error);
      return errorResponse(res, 'Error al cerrar sesión', 500);
    }
  }

  /**
   * @route POST /api/auth/resend-verification
   * @desc Reenviar email de verificación
   * @access Private
   * 
   * @header {string} Authorization - Bearer token
   * 
   * @returns {200} Email reenviado
   * @returns {400} Email ya verificado
   * @returns {500} Error del servidor
   */
  async resendVerificationEmail(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findByPk(userId);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      if (user.isEmailVerified) {
        return errorResponse(res, 'Email ya está verificado', 400);
      }

      // Generar nuevo token
      const emailVerificationToken = crypto.randomBytes(32).toString('hex');
      const emailVerificationExpires = new Date(Date.now() + config.tokens.emailVerification);

      await user.update({
        emailVerificationToken,
        emailVerificationExpires
      });

      // Enviar email
      try {
        await emailService.sendVerificationEmail(user.email, user.firstName, emailVerificationToken);
        logger.info(`Verification email resent to ${user.email}`);
      } catch (emailError) {
        logger.error('Error resending verification email:', emailError);
        return errorResponse(res, 'Error al enviar email de verificación', 500);
      }

      return successResponse(res, 'Email de verificación enviado. Por favor revisa tu bandeja de entrada.');
    } catch (error) {
      logger.error('Error in resendVerificationEmail:', error);
      return errorResponse(res, 'Error al reenviar email', 500);
    }
  }

  /**
   * @route GET /api/auth/profile
   * @desc Obtener perfil del usuario actual
   * @access Private
   * 
   * @returns {200} Datos del usuario con perfil relacionado
   * @returns {404} Usuario no encontrado
   * @returns {500} Error del servidor
   */
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findByPk(userId, {
        attributes: { exclude: ['password', 'refreshToken', 'resetPasswordToken', 'emailVerificationToken'] },
        include: [
          {
            model: Student,
            as: 'studentProfile',
            required: false
          },
          {
            model: Tutor,
            as: 'tutorProfile',
            required: false
          }
        ]
      });

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      return successResponse(res, 'Perfil obtenido exitosamente', user);
    } catch (error) {
      logger.error('Error in getProfile:', error);
      return errorResponse(res, 'Error al obtener perfil', 500);
    }
  }
}

module.exports = new AuthController();
