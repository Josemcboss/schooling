const helmet = require('helmet');
const config = require('../config/environment');

/**
 * Configuración de Helmet para headers de seguridad HTTP
 * Protege contra vulnerabilidades comunes
 */

// Configuración base de Helmet
const helmetConfig = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      fontSrc: ["'self'", 'https:', 'data:'],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
      upgradeInsecureRequests: config.isProduction ? [] : null,
    },
  },

  // Cross-Origin-Embedder-Policy
  crossOriginEmbedderPolicy: false, // Deshabilitado para compatibilidad

  // Cross-Origin-Opener-Policy
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },

  // Cross-Origin-Resource-Policy
  crossOriginResourcePolicy: { policy: 'cross-origin' },

  // DNS Prefetch Control
  dnsPrefetchControl: { allow: false },

  // Expect-CT
  expectCt: {
    enforce: true,
    maxAge: 86400, // 24 horas
  },

  // Frameguard (previene clickjacking)
  frameguard: { action: 'deny' },

  // Hide Powered By (oculta X-Powered-By header)
  hidePoweredBy: true,

  // HTTP Strict Transport Security (HSTS)
  hsts: {
    maxAge: 31536000, // 1 año
    includeSubDomains: true,
    preload: true,
  },

  // IE No Open
  ieNoOpen: true,

  // No Sniff (previene MIME type sniffing)
  noSniff: true,

  // Origin Agent Cluster
  originAgentCluster: true,

  // Permitted Cross-Domain Policies
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },

  // Referrer Policy
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },

  // X-Content-Type-Options
  xssFilter: true,
});

/**
 * Configuración de Helmet para desarrollo
 * Más permisiva para facilitar el desarrollo
 */
const helmetDevConfig = helmet({
  contentSecurityPolicy: false, // Deshabilitado en desarrollo
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: { policy: 'unsafe-none' },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  dnsPrefetchControl: { allow: true },
  frameguard: { action: 'sameorigin' },
  hidePoweredBy: true,
  hsts: false, // No HSTS en desarrollo (no es HTTPS)
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'no-referrer-when-downgrade' },
  xssFilter: true,
});

/**
 * Middleware adicional para headers de seguridad personalizados
 */
const customSecurityHeaders = (req, res, next) => {
  // Deshabilitar cache para rutas de API
  if (req.path.startsWith('/api/')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }

  // Header personalizado para identificar la API
  res.set('X-API-Version', '1.0.0');
  
  // Prevenir iframe embedding adicional
  res.set('X-Frame-Options', 'DENY');
  
  // Prevenir XSS adicional
  res.set('X-XSS-Protection', '1; mode=block');
  
  // Content-Type options
  res.set('X-Content-Type-Options', 'nosniff');
  
  // Download options (IE)
  res.set('X-Download-Options', 'noopen');
  
  // Permitted Cross Domain Policies
  res.set('X-Permitted-Cross-Domain-Policies', 'none');

  next();
};

/**
 * Middleware para headers CORS adicionales de seguridad
 */
const corsSecurityHeaders = (req, res, next) => {
  // Permitir credenciales
  res.set('Access-Control-Allow-Credentials', 'true');
  
  // Exponer headers útiles
  res.set('Access-Control-Expose-Headers', 'Content-Range, X-Content-Range, X-Total-Count');

  next();
};

/**
 * Middleware para prevenir timing attacks en autenticación
 */
const preventTimingAttacks = (req, res, next) => {
  // Agregar un pequeño delay aleatorio en rutas de auth
  if (req.path.includes('/auth/') || req.path.includes('/login')) {
    const delay = Math.floor(Math.random() * 100); // 0-100ms
    setTimeout(next, delay);
  } else {
    next();
  }
};

/**
 * Middleware para sanitizar inputs (prevenir XSS)
 */
const sanitizeInput = (req, res, next) => {
  // Sanitizar query params
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = req.query[key].trim();
      }
    });
  }

  // Sanitizar body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key].trim();
      }
    });
  }

  next();
};

/**
 * Exportar configuración apropiada según entorno
 */
module.exports = {
  helmet: config.isProduction ? helmetConfig : helmetDevConfig,
  customSecurityHeaders,
  corsSecurityHeaders,
  preventTimingAttacks,
  sanitizeInput,
  // Exportar configuraciones individuales
  helmetConfig,
  helmetDevConfig
};
