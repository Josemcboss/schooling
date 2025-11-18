# 🔧 CÓDIGO CORREGIDO - IMPLEMENTACIÓN LISTA

Este archivo contiene snippets de código listos para copiar/pegar en tu proyecto.

---

## 1. CORS SEGURO

**Archivo:** `backend/src/middleware/cors.js`

```javascript
const cors = require('cors');

// Whitelist de orígenes permitidos
const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:8000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:8000',
  // Agregar dominios de producción
  // 'https://yourdomain.com',
  // 'https://app.yourdomain.com'
];

const corsOptions = {
  origin: (origin, callback) => {
    // Permitir requests sin origin (mobile apps, Postman, etc.)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      // Rechazar orígenes no autorizados
      callback(new Error(`CORS policy: origin '${origin}' not allowed`));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  maxAge: 86400 // 24 horas
};

const corsMiddleware = cors(corsOptions);

// Middleware para preflight
const handlePreflight = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Origin', req.get('origin') || '*');
    res.header('Access-Control-Allow-Methods', corsOptions.methods.join(', '));
    res.header('Access-Control-Allow-Headers', corsOptions.allowedHeaders.join(', '));
    res.header('Access-Control-Max-Age', corsOptions.maxAge);
    return res.status(200).end();
  }
  next();
};

module.exports = {
  corsMiddleware,
  handlePreflight,
  ALLOWED_ORIGINS
};
```

---

## 2. JWT SEGURO

**Archivo:** `backend/src/config/environment.js`

```javascript
require('dotenv').config();
const crypto = require('crypto');

// Validar que tenemos secretos en producción
function validateSecrets() {
  const env = process.env.NODE_ENV || 'development';
  
  if (env === 'production') {
    const required = ['JWT_SECRET', 'JWT_REFRESH_SECRET'];
    for (const key of required) {
      if (!process.env[key]) {
        throw new Error(`FATAL: ${key} must be set in production environment`);
      }
    }
  }
}

validateSecrets();

const config = {
  // Server
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  apiUrl: process.env.API_URL || 'http://localhost:5000',

  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    name: process.env.DB_NAME || 'schooling_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    dialect: process.env.DB_DIALECT || 'postgres'
  },

  // JWT - SEGURO
  jwt: {
    secret: (() => {
      if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
      }
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET is required in production');
      }
      // Solo en desarrollo: generar uno aleatorio
      return crypto.randomBytes(32).toString('hex');
    })(),
    
    expiresIn: process.env.JWT_EXPIRES_IN || '1h', // 1 hora es seguro
    
    refreshSecret: (() => {
      if (process.env.JWT_REFRESH_SECRET) {
        return process.env.JWT_REFRESH_SECRET;
      }
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_REFRESH_SECRET is required in production');
      }
      return crypto.randomBytes(32).toString('hex');
    })(),
    
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' // 7 días
  },

  // ... resto de configuración
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test'
};

module.exports = config;
```

**Crear archivo `.env.example`:**

```env
# Environment
NODE_ENV=development

# Server
PORT=5000
API_URL=http://localhost:5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=schooling_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT (GENERA VALORES ALEATORIOS EN PRODUCCIÓN)
JWT_SECRET=your_secret_key_min_32_chars_long_random_string
JWT_REFRESH_SECRET=your_refresh_secret_key_min_32_chars_long_random_string
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:8000
CORS_CREDENTIALS=true

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# SendGrid
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@schooling.com
SENDGRID_FROM_NAME=Schooling Platform

# Jitsi
JITSI_DOMAIN=meet.jit.si
JITSI_SECRET=optional_secret

# Frontend
FRONTEND_URL=http://localhost:8000
```

---

## 3. VALIDACIÓN ROBUSTA DE EMAIL

**Archivo:** `backend/src/middleware/validator.js`

```javascript
const { body, validationResult } = require('express-validator');

// Validación robusta de email
const emailValidation = [
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Email es requerido')
    .isEmail().withMessage('Email debe ser válido')
    .normalizeEmail()
    .isLength({ max: 254 }).withMessage('Email muy largo')
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).withMessage('Formato de email inválido')
    .custom(async (email) => {
      // Rechazar dominios conocidos como spam
      const spamDomains = ['tempmail.com', '10minutemail.com', 'guerrillamail.com'];
      const domain = email.split('@')[1];
      
      if (spamDomains.includes(domain)) {
        throw new Error('Este dominio de email no está permitido');
      }
      
      // Verif icar MX records (opcional pero recomendado)
      try {
        const dns = require('dns').promises;
        const mxRecords = await dns.resolveMx(domain);
        if (!mxRecords || mxRecords.length === 0) {
          throw new Error('El dominio de email no es válido');
        }
      } catch (err) {
        // En desarrollo, permitir aunque falle MX
        if (process.env.NODE_ENV === 'production') {
          throw new Error('No se pudo verificar el dominio de email');
        }
      }
    })
];

// Validación de contraseña fuerte
const passwordValidation = [
  body('password')
    .notEmpty().withMessage('Contraseña es requerida')
    .isLength({ min: 8 }).withMessage('Contraseña mínimo 8 caracteres')
    .isLength({ max: 128 }).withMessage('Contraseña máximo 128 caracteres')
    .matches(/[a-z]/).withMessage('Debe contener minúsculas')
    .matches(/[A-Z]/).withMessage('Debe contener mayúsculas')
    .matches(/\d/).withMessage('Debe contener números')
    .matches(/[!@#$%^&*]/).withMessage('Debe contener caracteres especiales: !@#$%^&*')
    .custom(value => {
      // Rechazar contraseñas comunes
      const commonPasswords = ['password', '123456', 'qwerty', 'abc123'];
      if (commonPasswords.includes(value.toLowerCase())) {
        throw new Error('Contraseña muy común');
      }
      return true;
    })
];

// Validación de registro
const registerValidation = [
  body('email').custom(async (email) => {
    const { User } = require('../models');
    const user = await User.findOne({ where: { email } });
    if (user) {
      throw new Error('Este email ya está registrado');
    }
  }),
  ...emailValidation,
  ...passwordValidation,
  body('firstName')
    .trim()
    .notEmpty().withMessage('Nombre es requerido')
    .isLength({ min: 2, max: 50 }).withMessage('Nombre debe tener 2-50 caracteres')
    .matches(/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s'-]+$/).withMessage('Nombre contiene caracteres inválidos'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('Apellido es requerido')
    .isLength({ min: 2, max: 50 }).withMessage('Apellido debe tener 2-50 caracteres')
    .matches(/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s'-]+$/).withMessage('Apellido contiene caracteres inválidos'),
  body('role')
    .optional()
    .isIn(['student', 'tutor', 'admin']).withMessage('Rol inválido')
];

// Validación de login
const loginValidation = [
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Email es requerido')
    .isEmail().withMessage('Email inválido'),
  body('password')
    .notEmpty().withMessage('Contraseña es requerida')
];

// Manejador de errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = {
  emailValidation,
  passwordValidation,
  registerValidation,
  loginValidation,
  handleValidationErrors
};
```

---

## 4. REFRESH TOKEN SEGURO

**Archivo:** `backend/src/controllers/authController.js` (refreshToken method)

```javascript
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
      if (error.name === 'TokenExpiredError') {
        logger.warn(`Refresh token expirado para usuario ${decoded?.userId}`);
        return errorResponse(res, 'Refresh token expirado. Por favor inicia sesión nuevamente', 401);
      }
      logger.warn(`Invalid refresh token: ${error.message}`);
      return errorResponse(res, 'Refresh token inválido', 401);
    }

    // ⭐ CRÍTICO: Verificar que el usuario existe y sigue siendo activo
    const user = await User.findByPk(decoded.userId, {
      attributes: ['id', 'email', 'role', 'isActive', 'isEmailVerified']
    });

    if (!user) {
      logger.warn(`Refresh attempt para usuario inexistente: ${decoded.userId}`);
      return errorResponse(res, 'Usuario no encontrado', 401);
    }

    if (!user.isActive) {
      logger.warn(`Refresh attempt para usuario inactivo: ${user.email}`);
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

    logger.info(`Token refrescado para usuario: ${user.email}`);

    return successResponse(res, 'Token renovado exitosamente', {
      accessToken: newAccessToken,
      expiresIn: config.jwt.expiresIn
    });
  } catch (error) {
    logger.error('Error in refreshToken:', error);
    return errorResponse(res, 'Error al renovar token', 500);
  }
}
```

---

## 5. AUTORIZACIÓN SEGURA EN SESIONES

**Archivo:** `backend/src/controllers/sessionController.js`

```javascript
// Confirmar sesión - CON AUTORIZACIÓN
async confirmSession(req, res) {
  try {
    const { sessionId } = req.params;

    // Verificar que existe
    const session = await Session.findByPk(sessionId);
    if (!session) {
      return errorResponse(res, 'Sesión no encontrada', 404);
    }

    // ⭐ VERIFICAR AUTORIZACIÓN: Solo el tutor puede confirmar
    if (session.tutorId !== req.user.id) {
      logger.warn(
        `Unauthorized session access: usuario ${req.user.id} intento confirmar sesión ${sessionId} del tutor ${session.tutorId}`
      );
      return errorResponse(res, 'No tienes permiso para confirmar esta sesión', 403);
    }

    // ⭐ VERIFICAR ESTADO: Solo se pueden confirmar sesiones en estado 'scheduled'
    if (session.status !== 'scheduled') {
      return errorResponse(
        res,
        `No se puede confirmar una sesión en estado: ${session.status}`,
        400
      );
    }

    // Actualizar sesión
    await session.update({
      status: 'confirmed',
      confirmedAt: new Date()
    });

    // Notificar al estudiante (opcional)
    try {
      await emailService.sendSessionConfirmedEmail(session);
    } catch (emailError) {
      logger.error('Error sending confirmation email:', emailError);
      // No detenemos aunque falle email
    }

    logger.info(`Sesión ${sessionId} confirmada por tutor ${req.user.id}`);

    return successResponse(res, 'Sesión confirmada exitosamente', session);
  } catch (error) {
    logger.error('Error in confirmSession:', error);
    return errorResponse(res, 'Error al confirmar sesión', 500);
  }
}

// Obtener sesiones del estudiante - FILTRADAS
async getStudentSessions(req, res) {
  try {
    // Obtener perfil del estudiante
    const user = await User.findByPk(req.user.id);
    const student = await Student.findOne({ where: { userId: user.id } });

    if (!student) {
      return errorResponse(res, 'Perfil de estudiante no encontrado', 404);
    }

    // ⭐ SOLO sesiones de ESTE estudiante
    const sessions = await Session.findAll({
      where: { studentId: student.id },
      include: [
        {
          model: Student,
          as: 'student',
          include: [{ model: User, as: 'user' }]
        },
        {
          model: Tutor,
          as: 'tutor',
          include: [{ model: User, as: 'user' }]
        }
      ],
      order: [['scheduledStartTime', 'DESC']],
      limit: 50
    });

    logger.info(`Retrieved ${sessions.length} sessions for student ${student.id}`);

    return successResponse(res, 'Sesiones obtenidas', sessions);
  } catch (error) {
    logger.error('Error in getStudentSessions:', error);
    return errorResponse(res, 'Error al obtener sesiones', 500);
  }
}

// Obtener sesiones del tutor - FILTRADAS
async getTutorSessions(req, res) {
  try {
    // Obtener perfil del tutor
    const user = await User.findByPk(req.user.id);
    const tutor = await Tutor.findOne({ where: { userId: user.id } });

    if (!tutor) {
      return errorResponse(res, 'Perfil de tutor no encontrado', 404);
    }

    // ⭐ SOLO sesiones de ESTE tutor
    const sessions = await Session.findAll({
      where: { tutorId: tutor.id },
      include: [
        {
          model: Student,
          as: 'student',
          include: [{ model: User, as: 'user' }]
        },
        {
          model: Tutor,
          as: 'tutor',
          include: [{ model: User, as: 'user' }]
        }
      ],
      order: [['scheduledStartTime', 'DESC']],
      limit: 50
    });

    logger.info(`Retrieved ${sessions.length} sessions for tutor ${tutor.id}`);

    return successResponse(res, 'Sesiones obtenidas', sessions);
  } catch (error) {
    logger.error('Error in getTutorSessions:', error);
    return errorResponse(res, 'Error al obtener sesiones', 500);
  }
}
```

---

## 6. SANITIZACIÓN DE OUTPUT (XSS)

**Archivo:** `JS/utils.js` (o crear nuevo archivo)

```javascript
/**
 * Sanitizar HTML para prevenir XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

/**
 * Crear elemento seguramente sin XSS
 */
function createSafeElement(tag, content, className = '') {
  const element = document.createElement(tag);
  element.textContent = content; // textContent es seguro contra XSS
  if (className) {
    element.className = className;
  }
  return element;
}

/**
 * Ejemplo de uso en Secciones_tutores.html
 */
function createSessionCardSafe(session) {
  const card = document.createElement('div');
  card.className = 'section-card p-3 mb-3';

  // Crear título seguramente
  const title = createSafeElement('h6', session.subject || 'Sesión', 'mb-1');
  card.appendChild(title);

  // Crear nombre del estudiante seguramente
  const studentName = session.student?.user
    ? `${session.student.user.firstName} ${session.student.user.lastName}`
    : 'Estudiante';
  
  const studentEl = createSafeElement('p', studentName, 'text-muted');
  card.appendChild(studentEl);

  // Agregar otros elementos...
  return card;
}

// Exportar
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { escapeHtml, createSafeElement, createSessionCardSafe };
}
```

---

## 7. RATE LIMITING MEJORADO

**Archivo:** `backend/src/middleware/rateLimiter.js`

```javascript
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

// Cliente Redis (opcional pero recomendado para producción)
let redisClient = null;
if (process.env.REDIS_URL) {
  redisClient = redis.createClient({
    url: process.env.REDIS_URL,
    legacyMode: true
  });
  redisClient.connect();
}

// Rate limiter global
const apiLimiter = rateLimit({
  store: redisClient ? new RedisStore({
    client: redisClient,
    prefix: 'rl:api:'
  }) : undefined,
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: (req, res) => {
    // Admin no tiene límite
    if (req.user?.role === 'admin') return Infinity;
    return 100;
  },
  keyGenerator: (req, res) => req.user?.id || req.ip,
  message: 'Demasiados requests, intenta más tarde',
  standardHeaders: true, // Retornar información en headers RateLimit-*
  skip: (req, res) => {
    // No limitar requests a /health, /status
    return req.path === '/health' || req.path === '/status';
  }
});

// Rate limiter para autenticación
const authLimiter = rateLimit({
  store: redisClient ? new RedisStore({
    client: redisClient,
    prefix: 'rl:auth:'
  }) : undefined,
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos
  keyGenerator: (req, res) => req.body?.email || req.ip,
  message: 'Demasiados intentos de login. Intenta en 15 minutos',
  skipSuccessfulRequests: true // No contar intentos exitosos
});

// Rate limiter para reset de contraseña
const passwordResetLimiter = rateLimit({
  store: redisClient ? new RedisStore({
    client: redisClient,
    prefix: 'rl:pwd:'
  }) : undefined,
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 3, // 3 intentos por hora
  keyGenerator: (req, res) => req.body?.email || req.ip,
  message: 'Demasiadas solicitudes de reset. Intenta en 1 hora'
});

// Rate limiter para creación de sesiones
const sessionLimiter = rateLimit({
  store: redisClient ? new RedisStore({
    client: redisClient,
    prefix: 'rl:session:'
  }) : undefined,
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: (req, res) => {
    // Admin puede crear más sesiones
    if (req.user?.role === 'admin') return 1000;
    return 50;
  },
  keyGenerator: (req, res) => req.user?.id || req.ip,
  message: 'Demasiadas sesiones creadas. Intenta más tarde',
  skip: (req, res) => !req.user // No limitar si no está autenticado (dará 401)
});

module.exports = {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  sessionLimiter
};
```

---

## 8. VERIFICACIÓN DE ROL EN FRONTEND (CORRECTO)

**Archivo:** `HTML/Secciones_tutores.html`

```javascript
// Inicialización CORRECTA
document.addEventListener('DOMContentLoaded', async () => {
  // PASO 1: Verificar autenticación PRIMERO
  if (!authService.isAuthenticated()) {
    console.warn('Not authenticated, redirecting to login');
    window.location.href = '/HTML/Login.html';
    return; // ⭐ IMPORTANTE: return para no continuar
  }

  // PASO 2: Obtener usuario
  const user = authService.getCurrentUser();
  if (!user) {
    console.error('No user data in localStorage');
    window.location.href = '/HTML/Login.html';
    return;
  }

  // PASO 3: Verificar rol
  if (user.role !== 'tutor') {
    console.warn(`User role is ${user.role}, not tutor. Redirecting...`);
    
    // Redirigir a la página apropiada según su rol
    if (user.role === 'student') {
      window.location.href = '/HTML/Secciones.html';
    } else {
      window.location.href = '/HTML/Main.html';
    }
    return;
  }

  // PASO 4: Mostrar página
  console.log('User verified as tutor, loading sessions...');
  
  // Mostrar contenido (estaba oculto con CSS)
  document.body.style.display = 'block';
  
  // Cargar datos
  try {
    await loadSessions();
  } catch (error) {
    console.error('Error loading sessions:', error);
    showMessage('Error al cargar sesiones: ' + error.message, 'error');
  }
});
```

**Agregar a CSS para ocultar durante verificación:**
```css
body {
  display: none; /* Oculto hasta verificar */
}

body.authenticated {
  display: block; /* Mostrar una vez verificado */
}
```

```javascript
// Luego de verificar:
document.body.classList.add('authenticated');
```

---

## 9. .env PARA PRODUCCIÓN

**Archivo:** `.env` (NO commitear al repositorio)

```env
# 🔴 CAMBIAR ESTOS VALORES EN PRODUCCIÓN

# Environment
NODE_ENV=production

# Server
PORT=5000
API_URL=https://api.yourdomain.com

# Database
DB_HOST=db.yourdomain.com
DB_PORT=5432
DB_NAME=schooling_db_prod
DB_USER=schooling_user
DB_PASSWORD=CHANGE_ME_STRONG_PASSWORD

# JWT - GENERAR CON: openssl rand -hex 32
JWT_SECRET=generated_strong_secret_here_min_32_chars
JWT_REFRESH_SECRET=generated_strong_refresh_secret_min_32_chars
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=https://app.yourdomain.com
CORS_CREDENTIALS=true

# Redis (para rate limiting)
REDIS_URL=redis://localhost:6379

# Stripe
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_live_xxxxx

# SendGrid
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME=Schooling

# Jitsi
JITSI_DOMAIN=jitsi.yourdomain.com
JITSI_SECRET=your_jitsi_secret

# Frontend
FRONTEND_URL=https://app.yourdomain.com
```

**Script para generar secretos:**
```bash
#!/bin/bash
# generate_secrets.sh

echo "JWT_SECRET=$(openssl rand -hex 32)"
echo "JWT_REFRESH_SECRET=$(openssl rand -hex 32)"
```

Ejecutar:
```bash
chmod +x generate_secrets.sh
./generate_secrets.sh
```

---

