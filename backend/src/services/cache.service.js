const Redis = require('redis');
const logger = require('../utils/logger');

let cacheClient = null;

/**
 * Initialiser le client Redis pour le cache
 */
const initCacheClient = async () => {
  try {
    cacheClient = Redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      db: 1, // Utiliser la DB 1 pour le cache (DB 0 pour les tokens)
    });

    cacheClient.on('error', (err) => {
      logger.error('Redis Cache Client Error:', err);
      cacheClient = null;
    });

    await cacheClient.connect();
    logger.info('✅ Redis cache client connecté avec succès');
  } catch (error) {
    logger.warn('⚠️  Redis cache non disponible. Le cache en mémoire sera utilisé.');
    cacheClient = null;
  }
};

/**
 * Obtenir une valeur du cache
 * @param {string} key - Clé du cache
 * @returns {*} - Valeur du cache ou null
 */
const getCached = async (key) => {
  try {
    if (!cacheClient) return null;

    const cached = await cacheClient.get(key);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    logger.error('Erreur lors de la récupération du cache:', error);
  }
  return null;
};

/**
 * Stocker une valeur en cache
 * @param {string} key - Clé du cache
 * @param {*} value - Valeur à stocker
 * @param {number} ttl - Durée de vie en secondes (défaut: 3600)
 */
const setCache = async (key, value, ttl = 3600) => {
  try {
    if (!cacheClient) return;

    const serialized = JSON.stringify(value);
    await cacheClient.setEx(key, ttl, serialized);
  } catch (error) {
    logger.error('Erreur lors du stockage en cache:', error);
  }
};

/**
 * Supprimer une valeur du cache
 * @param {string} key - Clé du cache
 */
const deleteCache = async (key) => {
  try {
    if (!cacheClient) return;

    await cacheClient.del(key);
  } catch (error) {
    logger.error('Erreur lors de la suppression du cache:', error);
  }
};

/**
 * Supprimer toutes les valeurs du cache avec un pattern
 * @param {string} pattern - Pattern de clé (ex: user:*)
 */
const deleteCachePattern = async (pattern) => {
  try {
    if (!cacheClient) return;

    const keys = await cacheClient.keys(pattern);
    if (keys.length > 0) {
      await cacheClient.del(keys);
    }
  } catch (error) {
    logger.error('Erreur lors de la suppression du cache avec pattern:', error);
  }
};

/**
 * Nettoyer tout le cache
 */
const flushCache = async () => {
  try {
    if (!cacheClient) return;

    await cacheClient.flushDb();
    logger.info('Cache nettoyé avec succès');
  } catch (error) {
    logger.error('Erreur lors du nettoyage du cache:', error);
  }
};

/**
 * Décorateur pour mettre en cache automatiquement les résultats
 * @param {function} fn - Fonction à exécuter
 * @param {string} cacheKey - Clé du cache
 * @param {number} ttl - Durée de vie en secondes
 * @returns {*} - Résultat en cache ou calculé
 */
const withCache = async (fn, cacheKey, ttl = 3600) => {
  try {
    // Vérifier le cache
    const cached = await getCached(cacheKey);
    if (cached) {
      logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    // Exécuter la fonction
    const result = await fn();

    // Stocker en cache
    await setCache(cacheKey, result, ttl);

    return result;
  } catch (error) {
    logger.error('Erreur avec cache:', error);
    // En cas d'erreur, retourner le résultat sans cache
    return await fn();
  }
};

module.exports = {
  initCacheClient,
  getCached,
  setCache,
  deleteCache,
  deleteCachePattern,
  flushCache,
  withCache,
};
