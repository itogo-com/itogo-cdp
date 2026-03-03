const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const passport = require('passport');

class AuthController {
  /**
   * @desc    Inscription d'un utilisateur
   * @route   POST /api/v1/auth/register
   * @access  Public
   */
  register = catchAsync(async (req, res) => {
    const result = await authService.register(req.body);

    res.status(201).json(
      new ApiResponse(201, 'Inscription réussie. Veuillez vérifier votre email.', result)
    );
  });

  /**
   * @desc    Connexion d'un utilisateur
   * @route   POST /api/v1/auth/login
   * @access  Public
   */
  login = catchAsync(async (req, res, next) => {
    passport.authenticate('local', { session: false }, async (err, user, info) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        return res.status(401).json(new ApiResponse(401, info.message || 'Échec de connexion'));
      }

      const result = await authService.login(req.body.username, req.body.password);

      res.status(200).json(new ApiResponse(200, 'Connexion réussie', result));
    })(req, res, next);
  });

  /**
   * @desc    Vérifier l'email
   * @route   GET /api/v1/auth/verify-email/:token
   * @access  Public
   */
  verifyEmail = catchAsync(async (req, res) => {
    const result = await authService.verifyEmail(req.params.token);

    res.status(200).json(new ApiResponse(200, 'Email vérifié avec succès', result));
  });

  /**
   * @desc    Demander la réinitialisation du mot de passe
   * @route   POST /api/v1/auth/forgot-password
   * @access  Public
   */
  forgotPassword = catchAsync(async (req, res) => {
    const result = await authService.forgotPassword(req.body.email);

    res.status(200).json(new ApiResponse(200, result.message));
  });

  /**
   * @desc    Réinitialiser le mot de passe
   * @route   POST /api/v1/auth/reset-password
   * @access  Public
   */
  resetPassword = catchAsync(async (req, res) => {
    const { token, newPassword } = req.body;
    const result = await authService.resetPassword(token, newPassword);

    res.status(200).json(new ApiResponse(200, result.message));
  });

  /**
   * @desc    Changer le mot de passe
   * @route   POST /api/v1/auth/change-password
   * @access  Private
   */
  changePassword = catchAsync(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.id, currentPassword, newPassword);

    res.status(200).json(new ApiResponse(200, result.message));
  });

  /**
   * @desc    Rafraîchir le token
   * @route   POST /api/v1/auth/refresh-token
   * @access  Public
   */
  refreshToken = catchAsync(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);

    res.status(200).json(new ApiResponse(200, 'Token rafraîchi', result));
  });

  /**
   * @desc    Obtenir l'utilisateur connecté
   * @route   GET /api/v1/auth/me
   * @access  Private
   */
  getMe = catchAsync(async (req, res) => {
    res.status(200).json(new ApiResponse(200, 'Utilisateur récupéré', req.user));
  });

  /**
   * @desc    Déconnexion
   * @route   POST /api/v1/auth/logout
   * @access  Private
   */
  logout = catchAsync(async (req, res) => {
    // Extraire le token du header Authorization
    const token = req.headers.authorization?.split(' ')[1] || null;
    const result = await authService.logout(req.user.id, token);

    res.status(200).json(new ApiResponse(200, result.message));
  });

  /**
   * @desc    Déconnexion de tous les appareils
   * @route   POST /api/v1/auth/logout-all
   * @access  Private
   */
  logoutAll = catchAsync(async (req, res) => {
    const result = await authService.logoutAll(req.user.id);

    res.status(200).json(new ApiResponse(200, result.message));
  });
}

module.exports = new AuthController();
