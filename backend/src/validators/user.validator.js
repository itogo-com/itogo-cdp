const Joi = require('joi');
const { customValidations } = require('../middlewares/validation.middleware');

const userValidators = {
  // Validation pour la création d'utilisateur
  createUser: {
    body: Joi.object({
      username: Joi.string().alphanum().min(1).max(50).required(),
      email: Joi.string().email().required(),
      password: customValidations.password().required(),
      firstName: Joi.string().min(2).max(100).required(),
      lastName: Joi.string().min(2).max(100).required(),
      middleName: Joi.string().max(100).optional(),
      gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').optional(),
      dateOfBirth: Joi.date().max('now').optional(),
      phoneNumber: customValidations.phoneNumber().optional(),
      alternativePhone: customValidations.phoneNumber().optional(),
      address: Joi.string().max(255).optional(),
      city: Joi.string().max(100).optional(),
      region: Joi.string().max(100).optional(),
      postalCode: Joi.string().max(20).optional(),
      nationalIdNumber: Joi.string().max(50).optional(),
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
        .required(),
      notes: Joi.string().optional(),
    }),
  },

  // Validation pour la mise à jour d'utilisateur
  updateUser: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
    body: Joi.object({
      email: Joi.string().email().optional(),
      firstName: Joi.string().min(2).max(100).optional(),
      lastName: Joi.string().min(2).max(100).optional(),
      middleName: Joi.string().max(100).optional(),
      gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').optional(),
      dateOfBirth: Joi.date().max('now').optional(),
      phoneNumber: customValidations.phoneNumber().optional(),
      alternativePhone: customValidations.phoneNumber().optional(),
      address: Joi.string().max(255).optional(),
      city: Joi.string().max(100).optional(),
      region: Joi.string().max(100).optional(),
      postalCode: Joi.string().max(20).optional(),
      profilePictureUrl: Joi.string().uri().optional(),
      preferredLanguage: Joi.string().valid('fr', 'en').optional(),
      timezone: Joi.string().optional(),
      notes: Joi.string().optional(),
    }),
  },

  // Validation pour obtenir un utilisateur par ID
  getUserById: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
  },

  // Validation pour la suppression
  deleteUser: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
  },

  // Validation pour la pagination et recherche
  getUsers: {
    query: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
      search: Joi.string().optional(),
      role: Joi.string()
        .valid('SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT', 'STAFF', 'MINISTRY')
        .optional(),
      isActive: Joi.boolean().optional(),
    }),
  },
};

module.exports = userValidators;
