const Redis = require('redis');
const { prisma } = require('../config/database');
const logger = require('../utils/logger');

// Initialiser le client Redis
let redisClient = null;

const initRedisClient = async () => {
  let client = null;
  try {
    client = Redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT, 10) || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
    });

    let errorLogged = false;
    client.on('error', (err) => {
      if (!errorLogged) {
        errorLogged = true;
        logger.warn('Redis non disponible:', err?.code || err?.message || err);
      }
    });

    await client.connect();
    redisClient = client;
    logger.info('✅ Redis client connecté avec succès');
  } catch (error) {
    logger.warn(
      '⚠️  Redis non disponible. Utilisation de la base de données pour le blacklist des tokens.'
    );
    if (client) {
      try {
        await client.quit();
      } catch {
        // ignore
      }
    }
    redisClient = null;
  }
};

/**
 * Ajouter un token à la liste noire
 * @param {string} token - Token JWT à révoquer
 * @param {number} expiresAt - Timestamp de l'expiration du token
 */
const addTokenToBlacklist = async (token, expiresAt) => {
  try {
    const expiresIn = Math.floor((expiresAt - Date.now()) / 1000);

    // Si Redis est disponible, utiliser Redis (plus rapide)
    if (redisClient) {
      await redisClient.setEx(`blacklist:${token}`, expiresIn, '1');
      logger.debug(`Token ajouté à la liste noire Redis`);
    } else {
      // Sinon, utiliser la base de données
      await prisma.tokenBlacklist.create({
        data: {
          token,
          expiresAt: new Date(expiresAt),
        },
      });
      logger.debug(`Token ajouté à la liste noire (BD)`);
    }
  } catch (error) {
    logger.error('Erreur lors de l\'ajout du token à la liste noire:', error);
    throw error;
  }
};

/**
 * Vérifier si un token est dans la liste noire
 * @param {string} token - Token JWT
 * @returns {boolean} - true si le token est révoqué, false sinon
 */
const isTokenBlacklisted = async (token) => {
  try {
    // Si Redis est disponible, utiliser Redis
    if (redisClient) {
      const isBlacklisted = await redisClient.exists(`blacklist:${token}`);
      return isBlacklisted === 1;
    } else {
      // Sinon, utiliser la base de données
      const blacklisted = await prisma.tokenBlacklist.findUnique({
        where: { token },
      });
      return !!blacklisted;
    }
  } catch (error) {
    logger.error('Erreur lors de la vérification du token:', error);
    // En cas d'erreur, accepter le token (fail-open)
    return false;
  }
};

/**
 * Nettoyer les tokens expirés de la liste noire
 */
const cleanExpiredTokens = async () => {
  try {
    // Si Redis n'est pas disponible, nettoyer la BD
    if (!redisClient) {
      const now = new Date();
      const deleted = await prisma.tokenBlacklist.deleteMany({
        where: {
          expiresAt: {
            lt: now,
          },
        },
      });
      logger.debug(`${deleted.count} tokens expirés supprimés`);
    }
  } catch (error) {
    logger.error('Erreur lors du nettoyage des tokens expirés:', error);
  }
};

/**
 * Révoquer tous les tokens d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 */
const revokeUserTokens = async (userId) => {
  try {
    // Ajouter une clé Redis pour marquer l'utilisateur comme déconnecté
    if (redisClient) {
      await redisClient.setEx(`user:${userId}:loggedout`, 7 * 24 * 60 * 60, '1');
    } else {
      // Utiliser la BD pour tracker les déconnexions
      await prisma.userSession.deleteMany({
        where: { userId },
      });
    }
    logger.info(`Tous les tokens de l'utilisateur ${userId} ont été révoqués`);
  } catch (error) {
    logger.error('Erreur lors de la révocation des tokens utilisateur:', error);
    throw error;
  }
};

/**
 * Vérifier si l'utilisateur est déconnecté
 * @param {string} userId - ID de l'utilisateur
 * @returns {boolean} - true si l'utilisateur est déconnecté globalement
 */
const isUserLoggedOut = async (userId) => {
  try {
    if (redisClient) {
      const isLoggedOut = await redisClient.exists(`user:${userId}:loggedout`);
      return isLoggedOut === 1;
    }
    return false;
  } catch (error) {
    logger.error('Erreur lors de la vérification de la déconnexion utilisateur:', error);
    return false;
  }
};

module.exports = {
  initRedisClient,
  addTokenToBlacklist,
  isTokenBlacklisted,
  cleanExpiredTokens,
  revokeUserTokens,
  isUserLoggedOut,
};
