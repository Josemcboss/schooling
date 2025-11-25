require('dotenv').config();
const dns = require('dns');

// Force IPv4 resolution to avoid IPv6 connection timeouts
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

const express = require('express');
const http = require('http');
const morgan = require('morgan');
const compression = require('compression');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');

// Configuración
const config = require('./src/config/environment');
const { corsMiddleware, handlePreflight } = require('./src/middleware/cors');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');
const { apiLimiter } = require('./src/middleware/rateLimiter');
const { 
  helmet, 
  customSecurityHeaders, 
  corsSecurityHeaders,
  preventTimingAttacks,
  sanitizeInput 
} = require('./src/middleware/security');
const logger = require('./src/utils/logger');

// Base de datos
const db = require('./src/models');

// Socket.io
const { initSocket } = require('./src/socket');

// Rutas
const routes = require('./src/routes');

// Inicializar Express
const app = express();
const server = http.createServer(app);

// Inicializar Socket.io
const io = initSocket(server);

// ===== MIDDLEWARES DE SEGURIDAD (orden crítico) =====

// 1. Helmet - Headers de seguridad HTTP
app.use(helmet);

// 2. Headers personalizados de seguridad
app.use(customSecurityHeaders);

// 3. CORS - Control de orígenes
app.use(corsMiddleware);
app.use(handlePreflight);
app.use(corsSecurityHeaders);

// 4. Body parser con límites de tamaño
// Special handling for Stripe webhooks (needs raw body)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb' 
}));

// 5. Sanitización de inputs
app.use(sanitizeInput);

// 6. Compresión de respuestas
app.use(compression());

// 7. Logging HTTP
const morganFormat = config.isDevelopment ? 'dev' : 'combined';
const morganStream = {
  write: (message) => {
    logger.info(message.trim());
  }
};
app.use(morgan(morganFormat, { 
  stream: config.isProduction ? morganStream : process.stdout 
}));

// 8. Rate limiting global
app.use('/api/', apiLimiter);

// 9. Prevención de timing attacks en auth
app.use(preventTimingAttacks);

// ===== FIN MIDDLEWARES DE SEGURIDAD =====

// Hacer io accesible en req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Documentación Swagger/OpenAPI
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Schooling API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    syntaxHighlight: {
      activate: true,
      theme: 'monokai'
    }
  }
}));

// Rutas principales con versionado
app.use('/api/v1', routes);

// Mantener /api para backward compatibility
app.use('/api', routes);

// Ruta raíz - Redirigir al Login
app.get('/', (req, res) => {
  res.redirect('/HTML/Login.html');
});

// Ruta especial para reset-password con token
app.get('/reset-password/:token', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'HTML', 'reset-password.html'));
});

// Archivos estáticos - Servir frontend
const path = require('path');
app.use('/HTML', express.static(path.join(__dirname, '..', 'HTML')));
app.use('/CSS', express.static(path.join(__dirname, '..', 'CSS')));
app.use('/JS', express.static(path.join(__dirname, '..', 'JS')));
app.use('/Imagenes', express.static(path.join(__dirname, '..', 'Imagenes')));

// Servir archivos de uploads con logging
const uploadsPath = path.join(__dirname, 'uploads');
logger.info(`📁 Configurando ruta de uploads: ${uploadsPath}`);
app.use('/uploads', (req, res, next) => {
  logger.info(`📥 Solicitud de archivo: ${req.url}`);
  next();
}, express.static(uploadsPath));

// Manejo de rutas no encontradas
app.use(notFoundHandler);

// Manejo de errores
app.use(errorHandler);

// Función para iniciar el servidor
const startServer = async () => {
  try {
    // Verificar conexión a la base de datos
    logger.info('Verificando conexión a la base de datos...');
    const dbConnected = await db.testConnection();

    if (!dbConnected) {
      // No abortamos el arranque del servidor para permitir que
      // funcionalidades no dependientes de la DB (socket, rutas estáticas)
      // sigan disponibles. Marcamos el estado para que otras partes
      // de la app puedan reaccionar.
      logger.warn('No se pudo conectar a la base de datos. Continuando sin DB (modo degradado).');
      app.locals.dbConnected = false;
    } else {
      app.locals.dbConnected = true;
      
      // Ejecutar migraciones pendientes solo si hay conexión a la BD
      logger.info('Verificando migraciones pendientes...');
      try {
        await db.runMigrations();
        logger.info('Migraciones ejecutadas correctamente');
      } catch (migrationError) {
        logger.warn('Error ejecutando migraciones (no crítico):', migrationError.message);
      }
    }

    // Sincronizar modelos (solo en desarrollo)
    // Desactivado temporalmente para Supabase debido a conflictos de enum types
    // if (config.isDevelopment) {
    //   logger.info('Sincronizando modelos de la base de datos...');
    //   await db.sync({ alter: true });
    // }
    logger.info('Usando esquema de base de datos existente (sync desactivado)');

    // Iniciar servidor
    const PORT = config.port;
    server.listen(PORT, () => {
      logger.info(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🎓 Schooling API Server                             ║
║                                                       ║
║   Environment: ${config.env.padEnd(39)}║
║   Port: ${PORT.toString().padEnd(45)}║
║   API: http://localhost:${PORT}/api${' '.repeat(21)}║
║   Socket.io: Enabled${' '.repeat(31)}║
║                                                       ║
║   Status: ✅ Running                                  ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
      `);
    });

    // Manejo de errores del servidor
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Puerto ${PORT} ya está en uso`);
      } else {
        logger.error('Error del servidor:', error);
      }
      process.exit(1);
    });
    
  } catch (error) {
    logger.error('Error al iniciar el servidor:', error);
    // Si ocurre un error grave en el proceso de arranque, intentamos
    // iniciar el servidor igualmente en modo degradado sólo si aún no
    // se está escuchando. Sin embargo, para errores inesperados, salimos.
    if (!server.listening) {
      logger.error('Fallo crítico en inicio. Abortando.');
      process.exit(1);
    }
  }
};

// Manejo de cierre graceful
process.on('SIGTERM', async () => {
  logger.info('SIGTERM recibido. Cerrando servidor...');
  
  server.close(async () => {
    logger.info('Servidor HTTP cerrado');
    
    try {
      if (app.locals && app.locals.dbConnected && db && db.sequelize) {
        await db.sequelize.close();
        logger.info('Conexión a la base de datos cerrada');
      } else {
        logger.info('No hay conexión a la base de datos para cerrar (modo degradado)');
      }
      process.exit(0);
    } catch (error) {
      logger.error('Error al cerrar conexión a la base de datos:', error);
      process.exit(1);
    }
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT recibido. Cerrando servidor...');
  
  server.close(async () => {
    logger.info('Servidor HTTP cerrado');
    
    try {
      if (app.locals && app.locals.dbConnected && db && db.sequelize) {
        await db.sequelize.close();
        logger.info('Conexión a la base de datos cerrada');
      } else {
        logger.info('No hay conexión a la base de datos para cerrar (modo degradado)');
      }
      process.exit(0);
    } catch (error) {
      logger.error('Error al cerrar conexión a la base de datos:', error);
      process.exit(1);
    }
  });
});

// Manejo de errores no capturados
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Iniciar el servidor
startServer();

module.exports = { app, server, io };
