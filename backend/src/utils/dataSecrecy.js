/**
 * Middleware pour masquer les données sensibles dans les logs
 */

const sensitiveFields = [
  'password',
  'passwordChanged',
  'passwordResetToken',
  'passwordResetExpiry',
  'emailVerificationToken',
  'emailVerificationExpiry',
  'twoFactorSecret',
  'twoFactorToken',
  'accessToken',
  'refreshToken',
  'token',
  'jwt',
  'authorization',
  'creditCard',
  'ssn',
  'nationalId',
  'bankAccount',
  'apiKey',
  'apiSecret',
  'secret',
];

/**
 * Masquer les données sensibles dans un objet
 * @param {Object} obj - Objet à traiter
 * @returns {Object} - Objet avec données sensibles masquées
 */
const maskSensitiveData = (obj) => {
  if (!obj) return obj;

  if (typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => maskSensitiveData(item));
  }

  const masked = { ...obj };

  // Parcourir tous les champs
  for (const key in masked) {
    if (masked.hasOwnProperty(key)) {
      const lowerKey = key.toLowerCase();

      // Vérifier si c'est un champ sensible
      if (sensitiveFields.some((field) => lowerKey.includes(field))) {
        // Masquer le champ
        const value = masked[key];
        if (typeof value === 'string' && value) {
          masked[key] = `***${value.substring(Math.max(0, value.length - 3))}***`;
        } else if (value) {
          masked[key] = '***MASKED***';
        }
      } else if (typeof masked[key] === 'object') {
        // Récursivement pour les objets imbriqués
        masked[key] = maskSensitiveData(masked[key]);
      }
    }
  }

  return masked;
};

/**
 * Masquer des données spécifiques (e.g., pour les headers)
 * @param {string} headerName - Nom du header
 * @param {string} headerValue - Valeur du header
 * @returns {string} - Valeur masquée si sensible
 */
const maskHeader = (headerName, headerValue) => {
  const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];

  if (sensitiveHeaders.includes(headerName.toLowerCase()) && headerValue) {
    // Montrer les premiers et derniers caractères
    const visible = 10;
    if (headerValue.length > visible * 2) {
      const start = headerValue.substring(0, visible);
      const end = headerValue.substring(headerValue.length - visible);
      return `${start}...${end}`;
    } else {
      return '***MASKED***';
    }
  }

  return headerValue;
};

module.exports = {
  maskSensitiveData,
  maskHeader,
  sensitiveFields,
};
