const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const { maskSensitiveData } = require("../utils/dataSecrecy");
const { Prisma } = require("@prisma/client");

/**
 * Convertir les erreurs en ApiError
 */
const errorConverter = (err, req, res, next) => {
  let error = err;

  // Si ce n'est pas déjà une ApiError
  if (!(error instanceof ApiError)) {
    let statusCode = 500;
    let message = error.message || "Erreur serveur";

    // Erreurs Prisma
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      statusCode = 400;

      // Contrainte unique
      if (error.code === "P2002") {
        const field = error.meta?.target?.[0] || "champ";
        message = `Un enregistrement avec ce ${field} existe déjà`;
      }

      // Enregistrement non trouvé
      if (error.code === "P2025") {
        statusCode = 404;
        message = "Enregistrement non trouvé";
      }

      // Contrainte de clé étrangère
      if (error.code === "P2003") {
        message = "Référence invalide. Vérifiez les relations.";
      }
    }

    // Erreur de validation Prisma
    if (error instanceof Prisma.PrismaClientValidationError) {
      statusCode = 400;
      message = "Données invalides";
    }

    // Erreur JWT
    if (error.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Token JWT invalide";
    }

    if (error.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Token JWT expiré";
    }

    // Erreur de validation Joi
    if (error.name === "ValidationError") {
      statusCode = 400;
      message = error.message;
    }

    error = new ApiError(statusCode, message, false, err.stack);
  }

  next(error);
};

/**
 * Handler d'erreurs final
 */
const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  // En production, ne pas exposer les détails des erreurs serveur
  if (process.env.NODE_ENV === "production" && !err.isOperational) {
    statusCode = 500;
    message = "Erreur serveur interne";
  }

  // Logger l'erreur (avec masquage des données sensibles)
  const logMessage = {
    code: statusCode,
    message,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    user: req.user?.id || "anonymous",
    body: maskSensitiveData(req.body),
  };

  if (statusCode >= 500) {
    logger.error("Erreur serveur:", logMessage);
    logger.error(err.stack);
  } else {
    logger.warn("Erreur client:", logMessage);
  }

  // Réponse JSON (sans exposer les données sensibles)
  const response = {
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
};

/**
 * Handler pour les routes non trouvées (404)
 */
const notFound = (req, res, next) => {
  const error = new ApiError(404, `Route non trouvée: ${req.originalUrl}`);
  next(error);
};

module.exports = {
  errorConverter,
  errorHandler,
  notFound,
};
