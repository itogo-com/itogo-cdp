const Joi = require('joi');
const { customValidations } = require('../middlewares/validation.middleware');

const studentValidators = {
  // Validation pour la création d'étudiant
  createStudent: {
    body: Joi.object({
      userId: customValidations.objectId().required(),
      establishmentId: customValidations.objectId().optional(),
      enrollmentDate: Joi.date().max('now').optional(),
      expectedGraduationDate: Joi.date().min('now').optional(),
      currentLevel: Joi.string().max(50).optional(),
      currentYear: Joi.string().max(20).optional(),
      major: Joi.string().max(100).optional(),
      minor: Joi.string().max(100).optional(),
      isScholarship: Joi.boolean().default(false),
      scholarshipType: Joi.string().max(100).optional(),
      emergencyContactName: Joi.string().max(100).optional(),
      emergencyContactPhone: customValidations.phoneNumber().optional(),
      emergencyContactRelation: Joi.string().max(50).optional(),
      bloodGroup: Joi.string().max(10).optional(),
      allergies: Joi.string().optional(),
      medicalConditions: Joi.string().optional(),
      previousSchool: Joi.string().max(200).optional(),
      notes: Joi.string().optional(),
    }),
  },

  // Validation pour la mise à jour d'étudiant
  updateStudent: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
    body: Joi.object({
      establishmentId: customValidations.objectId().optional(),
      expectedGraduationDate: Joi.date().min('now').optional(),
      currentLevel: Joi.string().max(50).optional(),
      currentYear: Joi.string().max(20).optional(),
      major: Joi.string().max(100).optional(),
      minor: Joi.string().max(100).optional(),
      isScholarship: Joi.boolean().optional(),
      scholarshipType: Joi.string().max(100).optional(),
      emergencyContactName: Joi.string().max(100).optional(),
      emergencyContactPhone: customValidations.phoneNumber().optional(),
      emergencyContactRelation: Joi.string().max(50).optional(),
      bloodGroup: Joi.string().max(10).optional(),
      allergies: Joi.string().optional(),
      medicalConditions: Joi.string().optional(),
      notes: Joi.string().optional(),
    }),
  },

  // Validation pour obtenir un étudiant
  getStudentById: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
  },

  // Validation pour obtenir par matricule
  getStudentByMatricule: {
    params: Joi.object({
      matricule: customValidations.matricule().required(),
    }),
  },

  // Validation pour la pagination
  getStudents: {
    query: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
      search: Joi.string().optional(),
      establishmentId: customValidations.objectId().optional(),
      level: Joi.string().optional(),
      major: Joi.string().optional(),
      isActive: Joi.boolean().optional(),
    }),
  },
};

module.exports = studentValidators;
