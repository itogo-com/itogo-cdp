const logger = require('./logger');

/**
 * Valider les variables d'environnement critiques
 * @throws {Error} Si une variable d'environnement critique est manquante ou invalide
 */
const validateEnv = () => {
  const requiredVars = [
    'NODE_ENV',
    'PORT',
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'CORS_ORIGIN',
  ];

  const optionalVars = [
    'REDIS_HOST',
    'REDIS_PORT',
    'REDIS_PASSWORD',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'EMAIL_HOST',
    'EMAIL_PORT',
    'EMAIL_USER',
    'EMAIL_PASSWORD',
    'EMAIL_FROM',
  ];

  const missing = [];
  const invalid = [];

  // Vérifier les variables obligatoires
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  // Vérifier les valeurs invalides
  if (process.env.NODE_ENV && !['development', 'testing', 'production'].includes(process.env.NODE_ENV)) {
    invalid.push(`NODE_ENV doit être 'development', 'testing' ou 'production'. Actuel: ${process.env.NODE_ENV}`);
  }

  if (process.env.PORT && isNaN(parseInt(process.env.PORT))) {
    invalid.push(`PORT doit être un nombre. Actuel: ${process.env.PORT}`);
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    invalid.push(`JWT_SECRET doit avoir au moins 32 caractères. Actuel: ${process.env.JWT_SECRET.length} caractères`);
  }

  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.length < 32) {
    invalid.push(`JWT_REFRESH_SECRET doit avoir au moins 32 caractères. Actuel: ${process.env.JWT_REFRESH_SECRET.length} caractères`);
  }

  if (process.env.EMAIL_PORT && isNaN(parseInt(process.env.EMAIL_PORT))) {
    invalid.push(`EMAIL_PORT doit être un nombre. Actuel: ${process.env.EMAIL_PORT}`);
  }

  if (process.env.REDIS_PORT && isNaN(parseInt(process.env.REDIS_PORT))) {
    invalid.push(`REDIS_PORT doit être un nombre. Actuel: ${process.env.REDIS_PORT}`);
  }

  // Rapporter les erreurs
  if (missing.length > 0) {
    logger.error(`❌ Variables d'environnement manquantes: ${missing.join(', ')}`);
  }

  if (invalid.length > 0) {
    logger.error(`❌ Variables d'environnement invalides:`);
    invalid.forEach((err) => logger.error(`   - ${err}`));
  }

  if (missing.length > 0 || invalid.length > 0) {
    throw new Error('Validation des variables d\'environnement échouée');
  }

  // Loguer les variables optionnelles non configurées
  const notConfigured = [];
  for (const varName of optionalVars) {
    if (!process.env[varName]) {
      notConfigured.push(varName);
    }
  }

  if (notConfigured.length > 0) {
    logger.warn(`⚠️  Variables d'environnement optionnelles non configurées: ${notConfigured.join(', ')}`);
  }

  logger.info('✅ Validation des variables d\'environnement réussie');
};

module.exports = validateEnv;
