const express = require('express');
const courseController = require('../controllers/course.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Gestion des cours
 */

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// GET /api/v1/courses - Obtenir tous les cours
router.get('/', courseController.getAllCourses);

// GET /api/v1/courses/available - Cours disponibles
router.get('/available', courseController.getAvailableCourses);

// GET /api/v1/courses/statistics - Statistiques
router.get(
  '/statistics',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  courseController.getCourseStatistics
);

// GET /api/v1/courses/code/:courseCode - Par code
router.get('/code/:courseCode', courseController.getCourseByCourseCode);

// GET /api/v1/courses/:id - Par ID
router.get('/:id', courseController.getCourseById);

// POST /api/v1/courses - Créer un cours
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.TEACHER),
  courseController.createCourse
);

// PUT /api/v1/courses/:id - Mettre à jour
router.put(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.TEACHER),
  courseController.updateCourse
);

// DELETE /api/v1/courses/:id - Supprimer
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  courseController.deleteCourse
);

module.exports = router;
