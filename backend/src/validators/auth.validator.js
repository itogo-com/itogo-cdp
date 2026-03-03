const Joi = require('joi');
const { customValidations } = require('../middlewares/validation.middleware');

const authValidators = {
  // Validation pour le register
  register: {
    body: Joi.object({
      username: Joi.string().alphanum().min(3).max(50).required().messages({
        'string.alphanum': 'Le nom d\'utilisateur ne peut contenir que des lettres et chiffres',
        'string.min': 'Le nom d\'utilisateur doit contenir au moins 3 caractères',
        'string.max': 'Le nom d\'utilisateur ne peut pas dépasser 50 caractères',
        'any.required': 'Le nom d\'utilisateur est obligatoire',
      }),
      email: Joi.string().email().required().messages({
        'string.email': 'Email invalide',
        'any.required': 'L\'email est obligatoire',
      }),
      password: customValidations.password().required(),
      firstName: Joi.string().min(2).max(100).required().messages({
        'any.required': 'Le prénom est obligatoire',
      }),
      lastName: Joi.string().min(2).max(100).required().messages({
        'any.required': 'Le nom est obligatoire',
      }),
      middleName: Joi.string().max(100).optional(),
      phoneNumber: customValidations.phoneNumber().optional(),
      roles: Joi.array()
        .items(
          Joi.string().valid(
            'SUPER_ADMIN',
            'ADMIN',
            'TEACHER',
            'STUDENT',
            'PARENT',
            'STAFF',
            'MINISTRY'
          )
        )
        .min(1)
        .required()
        .messages({
          'any.required': 'Au moins un rôle est obligatoire',
        }),
    }),
  },

  // Validation pour le login
  login: {
    body: Joi.object({
      username: Joi.string().required().messages({
        'any.required': 'Le nom d\'utilisateur ou email est obligatoire',
      }),
      password: Joi.string().required().messages({
        'any.required': 'Le mot de passe est obligatoire',
      }),
    }),
  },

  // Validation pour forgot password
  forgotPassword: {
    body: Joi.object({
      email: Joi.string().email().required().messages({
        'string.email': 'Email invalide',
        'any.required': 'L\'email est obligatoire',
      }),
    }),
  },

  // Validation pour reset password
  resetPassword: {
    body: Joi.object({
      token: Joi.string().required().messages({
        'any.required': 'Le token est obligatoire',
      }),
      newPassword: customValidations.password().required(),
    }),
  },

  // Validation pour change password
  changePassword: {
    body: Joi.object({
      currentPassword: Joi.string().required().messages({
        'any.required': 'Le mot de passe actuel est obligatoire',
      }),
      newPassword: customValidations.password().required(),
    }),
  },
};

module.exports = authValidators;
