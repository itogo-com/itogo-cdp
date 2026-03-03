const passport = require('passport');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');
const logger = require('../utils/logger');

/**
 * Middleware pour vérifier l'authentification JWT
 */
const authenticate = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      logger.error('Erreur authentification:', err);
      return next(new ApiError(500, 'Erreur serveur'));
    }

    if (!user) {
      return next(new ApiError(401, 'Non authentifié. Token invalide ou expiré.'));
    }

    req.user = user;
    next();
  })(req, res, next);
};

/**
 * Middleware pour vérifier les rôles
 * @param {...string} allowedRoles - Rôles autorisés
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Non authentifié'));
    }

    // Vérifier si l'utilisateur a au moins un des rôles autorisés
    const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));

    if (!hasRole) {
      logger.warn(
        `Accès refusé pour l'utilisateur ${req.user.id} - Rôles requis: ${allowedRoles.join(', ')}`
      );
      return next(
        new ApiError(403, "Accès interdit. Vous n'avez pas les permissions nécessaires.")
      );
    }

    next();
  };
};

/**
 * Middleware pour vérifier si c'est le propriétaire de la ressource
 */
const isOwner = (req, res, next) => {
  const userId = req.params.id || req.params.userId;

  if (!userId) {
    return next(new ApiError(400, 'ID utilisateur manquant'));
  }

  // Vérifier si c'est le propriétaire ou un admin
  const isAdmin = req.user.roles.includes(ROLES.ADMIN) ||
                  req.user.roles.includes(ROLES.SUPER_ADMIN);
  const isOwner = req.user.id === userId;

  if (!isOwner && !isAdmin) {
    return next(new ApiError(403, "Vous ne pouvez accéder qu'à vos propres données"));
  }

  next();
};

/**
 * Middleware optionnel pour les routes publiques avec user optionnel
 */
const optionalAuth = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) {
      req.user = user;
    }
    next();
  })(req, res, next);
};

module.exports = {
  authenticate,
  authorize,
  isOwner,
  optionalAuth,
};
