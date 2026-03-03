const jwt = require("jsonwebtoken");

/**
 * Générer un token JWT
 * @param {Object} payload - Données à encoder
 * @param {string} expiresIn - Durée de validité
 * @returns {string} - Token JWT
 */
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '24h') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

/**
 * Générer un refresh token
 * @param {Object} payload - Données à encoder
 * @returns {string} - Refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });
};

/**
 * Vérifier un token
 * @param {string} token - Token à vérifier
 * @returns {Object} - Payload décodé avec le token brut
 */
const verifyToken = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  // Ajouter le token brut au payload pour vérification ultérieure
  decoded.raw = token;
  return decoded;
};

/**
 * Vérifier un refresh token
 * @param {string} token - Refresh token à vérifier
 * @returns {Object} - Payload décodé
 */
const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  decoded.raw = token;
  return decoded;
};

/**
 * Décoder un token sans vérifier la signature
 * Utile pour extraire les informations de base
 * @param {string} token - Token JWT
 * @returns {Object} - Payload décodé
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Obtenir l'expiration d'un token
 * @param {string} token - Token JWT
 * @returns {number} - Timestamp d'expiration en millisecondes
 */
const getTokenExpiration = (token) => {
  const decoded = jwt.decode(token);
  if (decoded && decoded.exp) {
    return decoded.exp * 1000; // Convertir en millisecondes
  }
  return null;
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken,
  decodeToken,
  getTokenExpiration,
};
