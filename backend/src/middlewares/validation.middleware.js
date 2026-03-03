const Joi = require('joi');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Construit un schéma Joi complet à partir d'un objet { body?, query?, params? }
 * @param {Object} def - Définition avec body, query, params (schémas Joi)
 * @returns {Object} Schéma Joi avec .validate()
 */
const buildSchema = (def) => {
  return Joi.object({
    body: def.body || Joi.object({}).unknown(true),
    query: def.query || Joi.object({}).unknown(true),
    params: def.params || Joi.object({}).unknown(true),
  });
};

/**
 * Middleware de validation générique
 * Accepte soit un schéma Joi complet, soit un objet { body?, query?, params? } (schémas Joi).
 * @param {Object|Joi.Schema} schemaOrDef - Schéma Joi ou définition { body, query, params }
 */
const validate = (schemaOrDef) => {
  const schema =
    schemaOrDef && typeof schemaOrDef.validate === 'function'
      ? schemaOrDef
      : buildSchema(schemaOrDef || {});

  return (req, res, next) => {
    const validationOptions = {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
    };

    const { error, value } = schema.validate(
      {
        body: req.body,
        query: req.query,
        params: req.params,
      },
      validationOptions
    );

    if (error) {
      const errorMessage = error.details.map((detail) => detail.message).join(', ');
      logger.warn(`Erreur de validation: ${errorMessage}`);
      return next(new ApiError(400, errorMessage));
    }

    Object.assign(req, value);
    next();
  };
};

/**
 * Schémas de validation personnalisés
 */
const customValidations = {
  // Validation d'un ID Prisma CUID (25 caractères alphanumériques)
  cuid: () =>
    Joi.string().custom((value, helpers) => {
      if (!value || !value.match(/^c[a-z0-9]{24}$/i)) {
        return helpers.error('any.invalid');
      }
      return value;
    }, 'CUID validation'),

  // Validation d'un ID type MongoDB (25 caractères alphanumériques)
  objectId: () =>
    Joi.string().custom((value, helpers) => {
      if (!value || !value.match(/^[a-z0-9]{25}$/i)) {
        return helpers.error('any.invalid');
      }
      return value;
    }, 'Object ID validation'),

  // Validation de mot de passe fort
  password: () =>
    Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/)
      .message(
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial",
      ),

  // Validation de numéro de téléphone (format Togo)
  phoneNumber: () =>
    Joi.string()
      .pattern(/^\+?228[0-9]{8}$/)
      .message("Format de téléphone invalide. Exemple: +22890123456"),

  // Validation de matricule étudiant
  matricule: () =>
    Joi.string()
      .pattern(/^EST-\d{4}-\d{6}$/)
      .message("Format de matricule invalide. Exemple: EST-2026-001234"),

  // Validation d'ID employé enseignant
  employeeId: () =>
    Joi.string()
      .pattern(/^PROF-\d{4}-\d{6}$/)
      .message("Format d'ID employé invalide. Exemple: PROF-2026-001234"),
};

module.exports = {
  validate,
  customValidations,
};
