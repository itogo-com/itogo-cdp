require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('./config/passport');
const { connectDB, disconnectDB } = require('./config/database');
const { testCloudinaryConnection } = require('./config/cloudinary');
const setupSwagger = require('./config/swagger');
const logger = require('./utils/logger');
const validateEnv = require('./utils/validateEnv');
const routes = require('./routes');
const { generalLimiter } = require('./middlewares/rateLimiter.middleware');
const { errorConverter, errorHandler, notFound } = require('./middlewares/error.middleware');
const { initRedisClient } = require('./services/tokenBlacklist.service');

// Valider les variables d'environnement
try {
  validateEnv();
} catch (error) {
  logger.error(error.message);
  process.exit(1);
}

// Créer l'application Express
const app = express();

// ==================== CONFIGURATION ====================

// Variables d'environnement
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ==================== MIDDLEWARES GLOBAUX ====================

// Sécurité HTTP - Configuration avancée
app.use(
  helmet({
    // Contrôle du chargement du contenu
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        connectSrc: ["'self'", "https://api.itogo-cdp.tg"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
      reportUri: '/api/v1/security/csp-report',
    },
    // Empêcher le sniffing de type MIME
    noSniff: true,
    // Empêcher les attaques XSS
    xssFilter: true,
    // Réduire les informations de référent
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    // Empêcher le clickjacking
    frameguard: { action: 'deny' },
    // Forcer HTTPS
    hsts: {
      maxAge: 31536000, // 1 an
      includeSubDomains: true,
      preload: true,
    },
    // Réduire les empreintes digitales du serveur
    hidePoweredBy: true,
    // Empêcher les aperçus en cache
    noCache: false,
  })
);

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sanitisation des requêtes
const { sanitizeInput, trimObject } = require('./middlewares/sanitizer.middleware');
app.use(sanitizeInput);

// Trim les espaces blancs
app.use((req, res, next) => {
  if (req.body) req.body = trimObject(req.body);
  if (req.query) req.query = trimObject(req.query);
  if (req.params) req.params = trimObject(req.params);
  next();
});

// Passport
app.use(passport.initialize());

// Rate limiting
if (NODE_ENV === 'production') {
  app.use(generalLimiter);
}

// Logger pour les requêtes (développement)
if (NODE_ENV === 'development') {
  const requestLogger = require('./middlewares/logger.middleware');
  app.use(requestLogger);
}

// ==================== ROUTES ====================

// Route racine
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Bienvenue sur l\'API iTogo CDP',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/api/v1/health',
    environment: NODE_ENV,
  });
});

// Documentation Swagger
setupSwagger(app);

// Routes API v1
app.use('/api/v1', routes);

// Route 404 - Non trouvée
app.use(notFound);

// ==================== GESTION DES ERREURS ====================

// Convertir les erreurs en ApiError
app.use(errorConverter);

// Handler d'erreurs
app.use(errorHandler);

// ==================== DÉMARRAGE DU SERVEUR ====================

const startServer = async () => {
  try {
    // Connexion à la base de données
    await connectDB();

    // Initialiser Redis pour la gestion des tokens
    await initRedisClient();

    // Test Cloudinary (optionnel)
    await testCloudinaryConnection();

    // Démarrer le serveur
    const server = app.listen(PORT, () => {
      logger.info(`
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║                        🎓 iTogo CDP - API Backend                     ║
║                                                                        ║
║  Environnement: ${NODE_ENV.padEnd(42)}                                 ║
║  Port:          ${PORT.toString().padEnd(42)}                          ║
║  URL:           http://localhost:${PORT}${" ".repeat(21)}              ║
║  Docs:          http://localhost:${PORT}/api-docs${" ".repeat(12)}     ║
║  Health:        http://localhost:${PORT}/api/v1/health${" ".repeat(7)} ║
║                                                                        ║
║  Statut:               ✅ Serveur démarré avec succès                 ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝
      `);
    });

    // Gestion de l'arrêt gracieux
    const gracefulShutdown = async (signal) => {
      logger.info(`\n${signal} reçu. Arrêt gracieux du serveur...`);

      server.close(async () => {
        logger.info('Serveur HTTP fermé');

        // Déconnexion de la base de données
        await disconnectDB();

        logger.info('Arrêt complet. Au revoir ! 👋');
        process.exit(0);
      });

      // Forcer l'arrêt après 10 secondes
      setTimeout(() => {
        logger.error('Arrêt forcé après timeout');
        process.exit(1);
      }, 10000);
    };

    // Écouter les signaux d'arrêt
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Gestion des erreurs non capturées
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });
  } catch (error) {
    logger.error('Erreur au démarrage du serveur:', error);
    process.exit(1);
  }
};

// Démarrer l'application
if (require.main === module) {
  startServer();
}

module.exports = app;
