const express = require('express');
const teacherController = require('../controllers/teacher.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Teachers
 *   description: Gestion des enseignants
 */

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// GET /api/v1/teachers - Obtenir tous les enseignants
router.get('/', teacherController.getAllTeachers);

// GET /api/v1/teachers/statistics - Statistiques
router.get(
  '/statistics',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  teacherController.getTeacherStatistics
);

// GET /api/v1/teachers/employee/:employeeId - Par employeeId
router.get('/employee/:employeeId', teacherController.getTeacherByEmployeeId);

// GET /api/v1/teachers/:id - Par ID
router.get('/:id', teacherController.getTeacherById);

// POST /api/v1/teachers - Créer un enseignant
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  teacherController.createTeacher
);

// PUT /api/v1/teachers/:id - Mettre à jour
router.put('/:id', teacherController.updateTeacher);

// PATCH /api/v1/teachers/:id/promote - Promouvoir
router.patch(
  '/:id/promote',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  teacherController.promoteAsDepartmentHead
);

// PATCH /api/v1/teachers/:id/demote - Rétrograder
router.patch(
  '/:id/demote',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  teacherController.demoteFromDepartmentHead
);

// DELETE /api/v1/teachers/:id - Supprimer
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  teacherController.deleteTeacher
);

module.exports = router;
