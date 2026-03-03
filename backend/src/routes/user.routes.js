const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate, authorize, isOwner } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');
const userValidators = require('../validators/user.validator');
const { ROLES } = require('../config/constants');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Gestion des utilisateurs
 */

// Routes publiques (aucune)

// Routes authentifiées
router.use(authenticate);

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Obtenir tous les utilisateurs
 *     tags: [Users]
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
 *         name: role
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 */
router.get(
  '/',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(userValidators.getUsers),
  userController.getAllUsers
);

/**
 * @swagger
 * /api/v1/users/statistics:
 *   get:
 *     summary: Obtenir les statistiques utilisateurs
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques récupérées
 */
router.get(
  '/statistics',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  userController.getUserStatistics
);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Obtenir un utilisateur par ID
 *     tags: [Users]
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
 *         description: Utilisateur récupéré
 *       404:
 *         description: Utilisateur non trouvé
 */
router.get('/:id', validate(userValidators.getUserById), userController.getUserById);

/**
 * @swagger
 * /api/v1/users/username/{username}:
 *   get:
 *     summary: Obtenir un utilisateur par username
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Utilisateur récupéré
 */
router.get('/username/:username', userController.getUserByUsername);

/**
 * @swagger
 * /api/v1/users:
 *   post:
 *     summary: Créer un utilisateur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Utilisateur créé
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  validate(userValidators.createUser),
  userController.createUser
);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   put:
 *     summary: Mettre à jour un utilisateur
 *     tags: [Users]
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
 *         description: Utilisateur mis à jour
 */
router.put(
  '/:id',
  isOwner,
  validate(userValidators.updateUser),
  userController.updateUser
);

/**
 * @swagger
 * /api/v1/users/{id}/activate:
 *   patch:
 *     summary: Activer un utilisateur
 *     tags: [Users]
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
 *         description: Utilisateur activé
 */
router.patch(
  '/:id/activate',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  userController.activateUser
);

/**
 * @swagger
 * /api/v1/users/{id}/deactivate:
 *   patch:
 *     summary: Désactiver un utilisateur
 *     tags: [Users]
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
 *         description: Utilisateur désactivé
 */
router.patch(
  '/:id/deactivate',
  authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  userController.deactivateUser
);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur
 *     tags: [Users]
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
 *         description: Utilisateur supprimé
 */
router.delete(
  '/:id',
  authorize(ROLES.SUPER_ADMIN),
  validate(userValidators.deleteUser),
  userController.deleteUser
);

/**
 * @swagger
 * /api/v1/users/{id}/roles:
 *   post:
 *     summary: Ajouter un rôle à un utilisateur
 *     tags: [Users]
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
 *         description: Rôle ajouté
 */
router.post('/:id/roles', authorize(ROLES.SUPER_ADMIN), userController.addRole);

/**
 * @swagger
 * /api/v1/users/{id}/roles/{role}:
 *   delete:
 *     summary: Retirer un rôle d'un utilisateur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Rôle retiré
 */
router.delete('/:id/roles/:role', authorize(ROLES.SUPER_ADMIN), userController.removeRole);

module.exports = router;
