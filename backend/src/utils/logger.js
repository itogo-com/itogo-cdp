const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const path = require('path');
const { maskSensitiveData } = require('./dataSecrecy');

// Créer le dossier logs s'il n'existe pas
const logsDir = path.join(__dirname, '../../logs');

// Format personnalisé qui masque les données sensibles
const createSecureFormat = () => {
  return winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    // Masquer les données sensibles dans les métadonnées
    const secureMeta = maskSensitiveData(metadata);

    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(secureMeta).length > 0) {
      msg += ` ${JSON.stringify(secureMeta, null, 2)}`;
    }
    return msg;
  });
};

// Configuration du format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Format pour la console avec masquage
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  createSecureFormat()
);

// Transport pour les fichiers avec rotation
const fileRotateTransport = new DailyRotateFile({
  filename: path.join(logsDir, 'itogo-cdp-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '30d',
  format: logFormat,
});

// Transport pour les erreurs
const errorRotateTransport = new DailyRotateFile({
  filename: path.join(logsDir, 'error-%DATE%.log'),
  datePattern: 'YYYY-MM-DD',
  maxSize: '20m',
  maxFiles: '30d',
  level: 'error',
  format: logFormat,
});

// Créer le logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: logFormat,
  transports: [
    fileRotateTransport,
    errorRotateTransport,
    new winston.transports.Console({
      format: consoleFormat,
    }),
  ],
  exceptionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, 'exceptions-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '30d',
    }),
  ],
  rejectionHandlers: [
    new DailyRotateFile({
      filename: path.join(logsDir, 'rejections-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '30d',
    }),
  ],
});

module.exports = logger;
