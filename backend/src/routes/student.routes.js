const express = require('express');
const studentController = require('../controllers/student.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');
const studentValidators = require('../validators/student.validator');
const { ROLES } = require('../config/constants');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Students
 *   description: Gestion des étudiants
 */

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * @swagger
 * /api/v1/students:
 *   get:
 *     summary: Obtenir tous les étudiants
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: establishmentId
 *         schema:
 *           type: string
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des étudiants
 */
router.get('/', validate(studentValidators.getStudents), studentController.getAllStudents);

/**
 * @swagger
 * /api/v1/students/statistics:
 *   get:
 *     summary: Obtenir les statistiques étudiants
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques récupérées
 */
router.get(
  '/statistics',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  studentController.getStudentStatistics
);

/**
 * @swagger
 * /api/v1/students/matricule/{matricule}:
 *   get:
 *     summary: Obtenir un étudiant par matricule
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: matricule
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Étudiant récupéré
 */
router.get(
  '/matricule/:matricule',
  validate(studentValidators.getStudentByMatricule),
  studentController.getStudentByMatricule
);

/**
 * @swagger
 * /api/v1/students/{id}:
 *   get:
 *     summary: Obtenir un étudiant par ID
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Étudiant récupéré
 */
router.get('/:id', validate(studentValidators.getStudentById), studentController.getStudentById);

/**
 * @swagger
 * /api/v1/students:
 *   post:
 *     summary: Créer un étudiant
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Étudiant créé
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(studentValidators.createStudent),
  studentController.createStudent
);

/**
 * @swagger
 * /api/v1/students/{id}:
 *   put:
 *     summary: Mettre à jour un étudiant
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Étudiant mis à jour
 */
router.put(
  '/:id',
  validate(studentValidators.updateStudent),
  studentController.updateStudent
);

/**
 * @swagger
 * /api/v1/students/{id}/calculate-gpa:
 *   post:
 *     summary: Calculer le GPA d'un étudiant
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: GPA calculé
 */
router.post('/:id/calculate-gpa', studentController.calculateGPA);

/**
 * @swagger
 * /api/v1/students/{id}:
 *   delete:
 *     summary: Supprimer un étudiant
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Étudiant supprimé
 */
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  studentController.deleteStudent
);

module.exports = router;
