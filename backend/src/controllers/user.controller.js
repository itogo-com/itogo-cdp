const userService = require('../services/user.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');

class UserController {
  /**
   * @desc    Créer un utilisateur
   * @route   POST /api/v1/users
   * @access  Private (Admin)
   */
  createUser = catchAsync(async (req, res) => {
    const user = await userService.createUser(req.body);

    res.status(201).json(new ApiResponse(201, 'Utilisateur créé avec succès', user));
  });

  /**
   * @desc    Obtenir tous les utilisateurs
   * @route   GET /api/v1/users
   * @access  Private (Admin)
   */
  getAllUsers = catchAsync(async (req, res) => {
    const result = await userService.getAllUsers(req.query);

    res.status(200).json(new ApiResponse(200, 'Utilisateurs récupérés', result));
  });

  /**
   * @desc    Obtenir un utilisateur par ID
   * @route   GET /api/v1/users/:id
   * @access  Private
   */
  getUserById = catchAsync(async (req, res) => {
    const user = await userService.getUserById(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Utilisateur récupéré', user));
  });

  /**
   * @desc    Obtenir un utilisateur par username
   * @route   GET /api/v1/users/username/:username
   * @access  Private
   */
  getUserByUsername = catchAsync(async (req, res) => {
    const user = await userService.getUserByUsername(req.params.username);

    res.status(200).json(new ApiResponse(200, 'Utilisateur récupéré', user));
  });

  /**
   * @desc    Obtenir un utilisateur par email
   * @route   GET /api/v1/users/email/:email
   * @access  Private
   */
  getUserByEmail = catchAsync(async (req, res) => {
    const user = await userService.getUserByEmail(req.params.email);

    res.status(200).json(new ApiResponse(200, 'Utilisateur récupéré', user));
  });

  /**
   * @desc    Mettre à jour un utilisateur
   * @route   PUT /api/v1/users/:id
   * @access  Private
   */
  updateUser = catchAsync(async (req, res) => {
    const user = await userService.updateUser(req.params.id, req.body);

    res.status(200).json(new ApiResponse(200, 'Utilisateur mis à jour', user));
  });

  /**
   * @desc    Activer un utilisateur
   * @route   PATCH /api/v1/users/:id/activate
   * @access  Private (Admin)
   */
  activateUser = catchAsync(async (req, res) => {
    const user = await userService.activateUser(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Utilisateur activé', user));
  });

  /**
   * @desc    Désactiver un utilisateur
   * @route   PATCH /api/v1/users/:id/deactivate
   * @access  Private (Admin)
   */
  deactivateUser = catchAsync(async (req, res) => {
    const user = await userService.deactivateUser(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Utilisateur désactivé', user));
  });

  /**
   * @desc    Supprimer un utilisateur
   * @route   DELETE /api/v1/users/:id
   * @access  Private (Admin)
   */
  deleteUser = catchAsync(async (req, res) => {
    await userService.deleteUser(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Utilisateur supprimé'));
  });

  /**
   * @desc    Ajouter un rôle à un utilisateur
   * @route   POST /api/v1/users/:id/roles
   * @access  Private (Admin)
   */
  addRole = catchAsync(async (req, res) => {
    const user = await userService.addRole(req.params.id, req.body.role);

    res.status(200).json(new ApiResponse(200, 'Rôle ajouté', user));
  });

  /**
   * @desc    Retirer un rôle d'un utilisateur
   * @route   DELETE /api/v1/users/:id/roles/:role
   * @access  Private (Admin)
   */
  removeRole = catchAsync(async (req, res) => {
    const user = await userService.removeRole(req.params.id, req.params.role);

    res.status(200).json(new ApiResponse(200, 'Rôle retiré', user));
  });

  /**
   * @desc    Obtenir les statistiques utilisateurs
   * @route   GET /api/v1/users/stats
   * @access  Private (Admin)
   */
  getUserStatistics = catchAsync(async (req, res) => {
    const stats = await userService.getUserStatistics();

    res.status(200).json(new ApiResponse(200, 'Statistiques récupérées', stats));
  });
}

module.exports = new UserController();
