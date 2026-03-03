const logger = require('../utils/logger');
const { maskSensitiveData, maskHeader } = require('../utils/dataSecrecy');

/**
 * Middleware pour loguer les requêtes avec masquage des données sensibles
 */
const requestLogger = (req, res, next) => {
  const originalJson = res.json;

  // Capturer la réponse
  res.json = function (data) {
    // Loguer la réponse (masquer les données sensibles)
    logResponse(req, res, data);

    // Appeler la méthode originale
    return originalJson.call(this, data);
  };

  // Loguer la requête
  logRequest(req);

  next();
};

/**
 * Loguer les début et fin en development
 * @param {*} req - Objet requête Express
 */
const logRequest = (req) => {
  const startTime = Date.now();

  // Masquer les données sensibles de la requête
  const maskedBody = maskSensitiveData(req.body);
  const maskedQuery = maskSensitiveData(req.query);
  const maskedParams = maskSensitiveData(req.params);

  // Loguer les informations de la requête (seulement si niveau DEBUG ou plus)
  if (process.env.NODE_ENV === 'development') {
    logger.debug(`→ ${req.method} ${req.path}`, {
      body: maskedBody,
      query: maskedQuery,
      params: maskedParams,
      userId: req.user?.id,
    });
  }

  // Stocker le temps de démarrage pour le calcul de la durée
  req.startTime = startTime;
};

/**
 * Loguer la réponse en development
 * @param {*} req - Objet requête Express
 * @param {*} res - Objet réponse Express
 * @param {*} data - Données de la réponse
 */
const logResponse = (req, res, data) => {
  if (process.env.NODE_ENV === 'development') {
    const duration = Date.now() - (req.startTime || Date.now());
    const maskedData = maskSensitiveData(data);

    if (res.statusCode >= 400) {
      logger.warn(`← ${res.statusCode} ${req.method} ${req.path} (${duration}ms)`, {
        response: maskedData,
      });
    } else {
      logger.debug(`← ${res.statusCode} ${req.method} ${req.path} (${duration}ms)`, {
        response: maskedData,
      });
    }
  }
};

module.exports = requestLogger;
