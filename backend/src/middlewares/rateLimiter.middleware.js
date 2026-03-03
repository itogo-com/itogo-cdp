const rateLimit = require('express-rate-limit');
const ApiError = require('../utils/ApiError');

/**
 * Rate limiter général (100 requêtes par 15 minutes)
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Trop de requêtes. Veuillez réessayer dans 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    throw new ApiError(429, 'Trop de requêtes. Veuillez réessayer plus tard.');
  },
});

/**
 * Rate limiter pour l'authentification (5 tentatives par 15 minutes)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  message: 'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.',
  handler: (req, res) => {
    throw new ApiError(
      429,
      'Trop de tentatives de connexion. Compte temporairement bloqué pour 15 minutes.'
    );
  },
});

/**
 * Rate limiter strict pour les opérations sensibles (3 requêtes par heure)
 */
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 3,
  message: 'Limite atteinte. Veuillez réessayer dans 1 heure.',
  handler: (req, res) => {
    throw new ApiError(429, 'Limite atteinte pour cette opération.');
  },
});

/**
 * Rate limiter pour les uploads (10 uploads par heure)
 */
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Limite d\'uploads atteinte. Veuillez réessayer dans 1 heure.',
  handler: (req, res) => {
    throw new ApiError(429, "Limite d'uploads atteinte.");
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  strictLimiter,
  uploadLimiter,
};
