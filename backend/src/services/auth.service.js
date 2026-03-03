const bcrypt = require('bcryptjs');
const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { generateToken, generateRefreshToken, getTokenExpiration } = require('../utils/jwt');
const { generateRandomToken } = require('../utils/helpers');
const logger = require('../utils/logger');
const emailService = require('./email.service');
const { addTokenToBlacklist, revokeUserTokens } = require('./tokenBlacklist.service');

class AuthService {
  /**
   * Inscription d'un nouvel utilisateur
   */
  async register(userData) {
    const { username, email, password, roles, ...otherData } = userData;

    // Vérifier si le username existe déjà
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      throw new ApiError(400, 'Ce nom d\'utilisateur est déjà utilisé');
    }

    // Vérifier si l'email existe déjà
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw new ApiError(400, 'Cet email est déjà utilisé');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Générer un token de vérification d'email
    const emailVerificationToken = generateRandomToken(32);
    const emailVerificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        roles,
        emailVerificationToken,
        emailVerificationExpiry,
        ...otherData,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        isActive: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });

    // Envoyer l'email de vérification
    await emailService.sendVerificationEmail(user.email, emailVerificationToken);

    logger.info(`Nouvel utilisateur inscrit: ${user.id} - ${user.username}`);

    // Générer les tokens
    const accessToken = generateToken({ id: user.id, roles: user.roles });
    const refreshToken = generateRefreshToken({ id: user.id });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Connexion d'un utilisateur
   */
  async login(username, password) {
    // Chercher l'utilisateur
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email: username }],
        isDeleted: false,
      },
      include: {
        student: true,
        teacher: true,
      },
    });

    if (!user) {
      throw new ApiError(401, 'Identifiants incorrects');
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      throw new ApiError(403, 'Votre compte est désactivé. Contactez l\'administrateur.');
    }

    // Vérifier si le compte est verrouillé
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      const minutesLeft = Math.ceil((new Date(user.lockedUntil) - new Date()) / 60000);
      throw new ApiError(
        423,
        `Compte verrouillé. Réessayez dans ${minutesLeft} minute(s).`
      );
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Incrémenter les tentatives
      const loginAttempts = user.loginAttempts + 1;
      const updateData = { loginAttempts };

      // Verrouiller après 5 tentatives
      if (loginAttempts >= 5) {
        updateData.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 min
        logger.warn(`Compte verrouillé: ${user.id} - ${user.username}`);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      throw new ApiError(401, 'Identifiants incorrects');
    }

    // Réinitialiser les tentatives et mettre à jour lastLogin
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date(),
      },
    });

    // Retirer le mot de passe
    const { password: _, ...userWithoutPassword } = user;

    logger.info(`Connexion réussie: ${user.id} - ${user.username}`);

    // Générer les tokens
    const accessToken = generateToken({ id: user.id, roles: user.roles });
    const refreshToken = generateRefreshToken({ id: user.id });

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Vérifier l'email
   */
  async verifyEmail(token) {
    const user = await prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpiry: {
          gte: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError(400, 'Token de vérification invalide ou expiré');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      },
    });

    logger.info(`Email vérifié: ${user.id} - ${user.email}`);

    return { message: 'Email vérifié avec succès' };
  }

  /**
   * Demander la réinitialisation du mot de passe
   */
  async forgotPassword(email) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Ne pas révéler si l'email existe
      return { message: 'Si l\'email existe, un lien de réinitialisation a été envoyé' };
    }

    // Générer un token
    const resetToken = generateRandomToken(32);
    const resetExpiry = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1h

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpiry: resetExpiry,
      },
    });

    // Envoyer l'email
    await emailService.sendPasswordResetEmail(user.email, resetToken);

    logger.info(`Demande de réinitialisation: ${user.id} - ${user.email}`);

    return { message: 'Si l\'email existe, un lien de réinitialisation a été envoyé' };
  }

  /**
   * Réinitialiser le mot de passe
   */
  async resetPassword(token, newPassword) {
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpiry: {
          gte: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError(400, 'Token de réinitialisation invalide ou expiré');
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpiry: null,
        loginAttempts: 0,
        lockedUntil: null,
      },
    });

    logger.info(`Mot de passe réinitialisé: ${user.id} - ${user.email}`);

    return { message: 'Mot de passe réinitialisé avec succès' };
  }

  /**
   * Changer le mot de passe
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    // Vérifier le mot de passe actuel
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new ApiError(401, 'Mot de passe actuel incorrect');
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    logger.info(`Mot de passe changé: ${userId}`);

    return { message: 'Mot de passe changé avec succès' };
  }

  /**
   * Rafraîchir le token
   */
  async refreshToken(refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          roles: true,
          isActive: true,
          isDeleted: true,
        },
      });

      if (!user || !user.isActive || user.isDeleted) {
        throw new ApiError(401, 'Token invalide');
      }

      const newAccessToken = generateToken({ id: user.id, roles: user.roles });

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new ApiError(401, 'Refresh token invalide');
    }
  }

  /**
   * Déconnexion - Ajouter le token à la liste noire
   */
  async logout(userId, token) {
    try {
      // Ajouter le token à la liste noire
      if (token) {
        const expiresAt = getTokenExpiration(token);
        if (expiresAt) {
          await addTokenToBlacklist(token, expiresAt);
        }
      }

      logger.info(`Déconnexion: ${userId}`);
      return { message: 'Déconnexion réussie' };
    } catch (error) {
      logger.error('Erreur lors de la déconnexion:', error);
      throw error;
    }
  }

  /**
   * Déconnexion de tous les appareils - Révoquer tous les tokens
   */
  async logoutAll(userId) {
    try {
      await revokeUserTokens(userId);
      logger.info(`Tous les tokens révoqués pour l'utilisateur: ${userId}`);
      return { message: 'Déconnexion de tous les appareils réussie' };
    } catch (error) {
      logger.error('Erreur lors de la révocation des tokens:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();
