const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const logger = require('../utils/logger');

// Configuration de la connexion PostgreSQL
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  logger.error('DATABASE_URL n\'est pas défini');
  process.exit(1);
}

// Créer un pool de connexions PostgreSQL
const pool = new Pool({ connectionString });

// Créer l'adapter PostgreSQL pour Prisma
const adapter = new PrismaPg(pool);

// Créer une instance unique de Prisma Client avec configuration optimisée
const prisma = new PrismaClient({
  adapter,
  // Configuration logging
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'event' },
    { level: 'info', emit: 'event' },
    { level: 'warn', emit: 'event' },
  ],
  // Optimisation de la performance
  errorFormat: 'pretty',
});

// Logger les requêtes en développement (avec limite de durée)
if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e) => {
    if (e.duration > 100) {
      // Alerter si durée > 100ms
      logger.warn(`⚠️  Query lente (${e.duration}ms): ${e.query}`);
    } else {
      logger.debug(`Query (${e.duration}ms): ${e.query}`);
    }
  });
}

// Logger les erreurs
prisma.$on('error', (e) => {
  logger.error('Prisma Error:', e.message);
});

// Tester la connexion
const connectDB = async () => {
  try {
    await prisma.$connect();
    logger.info('✅ Base de données connectée avec succès');

    // Afficher les informations de connexion de la BD
    const dbInfo = await prisma.$queryRaw`SELECT version();`;
    if (dbInfo && dbInfo[0]) {
      logger.info(`📊 PostgreSQL: ${dbInfo[0].version}`);
    }
  } catch (error) {
    logger.error('❌ Erreur de connexion à la base de données:', error.message);
    process.exit(1);
  }
};

// Déconnexion propre
const disconnectDB = async () => {
  try {
    await prisma.$disconnect();
    await pool.end(); // Fermer le pool de connexions
    logger.info('Base de données déconnectée');
  } catch (error) {
    logger.error('Erreur lors de la déconnexion:', error);
  }
};

module.exports = { prisma, connectDB, disconnectDB };
