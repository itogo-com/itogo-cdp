const xss = require('xss');

/**
 * Middleware pour sanitiser les données d'entrée contre XSS
 */
const sanitizeInput = (req, res, next) => {
  // Sanitiser le body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }

  // Sanitiser les query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }

  // Sanitiser les params
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params);
  }

  next();
};

/**
 * Nettoyer un objet en supprimant les scripts XSS potentiels
 * @param {Object} obj - Objet à nettoyer
 * @returns {Object} - Objet nettoyé
 */
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item));
  }

  const sanitized = {};

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];

      if (typeof value === 'string') {
        // Nettoyer les chaînes contre XSS mais permettre les balises HTML de base
        sanitized[key] = sanitizeString(value);
      } else if (typeof value === 'object') {
        // Récursivement pour les objets imbriqués
        sanitized[key] = sanitizeObject(value);
      } else {
        // Pour les autres types, garde la valeur telle quelle
        sanitized[key] = value;
      }
    }
  }

  return sanitized;
};

/**
 * Nettoyer une chaîne contre XSS
 * @param {string} str - Chaîne à nettoyer
 * @returns {string} - Chaîne nettoyée
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') {
    return str;
  }

  // Utiliser XSS pour nettoyer la chaîne
  const whiteList = {
    a: ['href', 'title'],
    b: [],
    i: [],
    em: [],
    strong: [],
    p: [],
    br: [],
    ul: [],
    ol: [],
    li: [],
    blockquote: [],
    code: [],
    pre: [],
  };

  return xss(str, { whiteList });
};

/**
 * Trim les espaces blancs des propriétés des objets
 * @param {Object} obj - Objet à traiter
 * @returns {Object} - Objet avec espaces trimés
 */
const trimObject = (obj) => {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => trimObject(item));
  }

  const trimmed = {};

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];

      if (typeof value === 'string') {
        // Trim les espaces blancs
        trimmed[key] = value.trim();
      } else if (typeof value === 'object') {
        trimmed[key] = trimObject(value);
      } else {
        trimmed[key] = value;
      }
    }
  }

  return trimmed;
};

module.exports = {
  sanitizeInput,
  sanitizeObject,
  sanitizeString,
  trimObject,
};
