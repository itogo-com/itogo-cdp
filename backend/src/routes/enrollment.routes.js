const express = require('express');
const enrollmentController = require('../controllers/enrollment.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Enrollments
 *   description: Gestion des inscriptions
 */

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// GET /api/v1/enrollments/statistics - Statistiques
router.get(
  '/statistics',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  enrollmentController.getEnrollmentStatistics
);

// GET /api/v1/enrollments/student/:studentId - Par étudiant
router.get('/student/:studentId', enrollmentController.getEnrollmentsByStudent);

// GET /api/v1/enrollments/course/:courseId - Par cours
router.get('/course/:courseId', enrollmentController.getEnrollmentsByCourse);

// GET /api/v1/enrollments/:id - Par ID
router.get('/:id', enrollmentController.getEnrollmentById);

// POST /api/v1/enrollments - Créer une inscription
router.post('/', enrollmentController.enrollStudent);

// PUT /api/v1/enrollments/:id - Mettre à jour
router.put('/:id', enrollmentController.updateEnrollment);

// PATCH /api/v1/enrollments/:id/complete - Compléter
router.patch(
  '/:id/complete',
  authorize(ROLES.ADMIN, ROLES.TEACHER),
  enrollmentController.completeEnrollment
);

// PATCH /api/v1/enrollments/:id/withdraw - Retirer
router.patch('/:id/withdraw', enrollmentController.withdrawEnrollment);

// PATCH /api/v1/enrollments/:id/attendance - Marquer présence
router.patch(
  '/:id/attendance',
  authorize(ROLES.TEACHER, ROLES.ADMIN),
  enrollmentController.markAttendance
);

// PATCH /api/v1/enrollments/:id/absence - Marquer absence
router.patch(
  '/:id/absence',
  authorize(ROLES.TEACHER, ROLES.ADMIN),
  enrollmentController.markAbsence
);

// DELETE /api/v1/enrollments/:id - Supprimer
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  enrollmentController.deleteEnrollment
);

module.exports = router;
