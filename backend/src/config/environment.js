require('dotenv').config();
const crypto = require('crypto');

// ⭐ Validar que tenemos secretos en producción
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

  // JWT - ⭐ SEGURO CON VALIDACIÓN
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
    
    expiresIn: process.env.JWT_EXPIRES_IN || '1h', // ⭐ Cambiar a 1 hora (seguro)
    
    refreshSecret: (() => {
      if (process.env.JWT_REFRESH_SECRET) {
        return process.env.JWT_REFRESH_SECRET;
      }
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_REFRESH_SECRET is required in production');
      }
      return crypto.randomBytes(32).toString('hex');
    })(),
    
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' // ⭐ Cambiar a 7 días
  },

  // Stripe
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:8000,http://127.0.0.1:3000,http://127.0.0.1:8000',
    credentials: process.env.CORS_CREDENTIALS === 'true' || true
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 5242880, // 5MB
    uploadPath: process.env.UPLOAD_PATH || './uploads'
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 min
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || (process.env.NODE_ENV === 'production' ? 100 : 10000) // 10000 en dev, 100 en prod
  },

  // SendGrid Email
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY,
    fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@schooling.com',
    fromName: process.env.SENDGRID_FROM_NAME || 'Schooling Platform'
  },

  // Jitsi Meet configuration
  jitsi: {
    domain: process.env.JITSI_DOMAIN || 'meet.jit.si',
    secret: process.env.JITSI_SECRET || null,
    appId: process.env.JITSI_APP_ID || 'schooling'
  },

  // URLs
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Token Expiration Times
  tokens: {
    emailVerification: 24 * 60 * 60 * 1000, // 24 horas en ms
    passwordReset: 60 * 60 * 1000 // 1 hora en ms
  },

  // Modos
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test'
};

module.exports = config;
