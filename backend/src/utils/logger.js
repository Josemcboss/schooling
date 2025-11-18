const winston = require('winston');
const path = require('path');
const config = require('../config/environment');

// Definir niveles de log personalizados
const customLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4
  },
  colors: {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue'
  }
};

// Agregar colores
winston.addColors(customLevels.colors);

// Formato personalizado
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Formato para consola con colores
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(
    (info) => `${info.timestamp} [${info.level}]: ${info.message}`
  )
);

// Crear transports
const transports = [];

// Console transport (siempre activo en desarrollo)
if (config.isDevelopment) {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat
    })
  );
}

// File transports (siempre activos)
transports.push(
  // Log de errores
  new winston.transports.File({
    filename: path.join('logs', 'error.log'),
    level: 'error',
    format: logFormat,
    maxsize: 5242880, // 5MB
    maxFiles: 5
  }),
  // Log combinado
  new winston.transports.File({
    filename: path.join('logs', 'combined.log'),
    format: logFormat,
    maxsize: 5242880, // 5MB
    maxFiles: 5
  })
);

// Crear logger
const logger = winston.createLogger({
  levels: customLevels.levels,
  level: config.isDevelopment ? 'debug' : 'info',
  format: logFormat,
  transports,
  exitOnError: false
});

// Stream para Morgan (HTTP logging)
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  }
};

module.exports = logger;
