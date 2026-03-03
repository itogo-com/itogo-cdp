const Joi = require('joi');
const { customValidations } = require('../middlewares/validation.middleware');

const teacherValidators = {
  // Validation pour la création d'enseignant
  createTeacher: {
    body: Joi.object({
      userId: customValidations.objectId().required(),
      establishmentId: customValidations.objectId().optional(),
      hireDate: Joi.date().max('now').optional(),
      department: Joi.string().max(100).optional(),
      specialization: Joi.string().max(200).optional(),
 
    }),
  },

  // Validation pour la mise à jour
  updateTeacher: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
    body: Joi.object({
      establishmentId: customValidations.objectId().optional(),
      hireDate: Joi.date().max('now').optional(),
      department: Joi.string().max(100).optional(),
      specialization: Joi.string().max(200).optional(),
      qualification: Joi.string().max(200).optional(),
      degree: Joi.string().max(100).optional(),
      university: Joi.string().max(200).optional(),
      graduationYear: Joi.number().integer().min(1900).max(2100).optional(),
      experienceYears: Joi.number().integer().min(0).optional(),
      employmentType: Joi.string().max(50).optional(),
      salary: Joi.number().positive().optional(),
      officeNumber: Joi.string().max(50).optional(),
      officeHours: Joi.string().max(200).optional(),
      researchInterests: Joi.string().optional(),
      publications: Joi.string().optional(),
      certifications: Joi.string().optional(),
      awards: Joi.string().optional(),
      notes: Joi.string().optional(),
    }),
  },

  // Validation pour obtenir par ID
  getTeacherById: {
    params: Joi.object({
      id: customValidations.objectId().required(),
    }),
  },

  // Validation pour la pagination
  getTeachers: {
    query: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
      search: Joi.string().optional(),
      establishmentId: customValidations.objectId().optional(),
      department: Joi.string().optional(),
      isActive: Joi.boolean().optional(),
    }),
  },
};

module.exports = teacherValidators;
