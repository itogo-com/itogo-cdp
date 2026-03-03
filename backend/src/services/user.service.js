const bcrypt = require('bcryptjs');
const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, calculateAge } = require('../utils/helpers');
const logger = require('../utils/logger');

class UserService {
  /**
   * Créer un utilisateur
   */
  async createUser(userData) {
    const { username, email, password, roles, ...otherData } = userData;

    // Vérifier si le username existe
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      throw new ApiError(400, 'Ce nom d\'utilisateur est déjà utilisé');
    }

    // Vérifier si l'email existe
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw new ApiError(400, 'Cet email est déjà utilisé');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        roles,
        ...otherData,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        middleName: true,
        gender: true,
        dateOfBirth: true,
        phoneNumber: true,
        roles: true,
        isActive: true,
        createdAt: true,
      },
    });

    logger.info(`Utilisateur créé: ${user.id} - ${user.username}`);

    return user;
  }

  /**
   * Obtenir un utilisateur par ID
   */
  async getUserById(userId) {
    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        isDeleted: false,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        middleName: true,
        gender: true,
        dateOfBirth: true,
        phoneNumber: true,
        alternativePhone: true,
        address: true,
        city: true,
        region: true,
        country: true,
        postalCode: true,
        profilePictureUrl: true,
        nationalIdNumber: true,
        roles: true,
        isActive: true,
        isEmailVerified: true,
        isPhoneVerified: true,
        lastLogin: true,
        preferredLanguage: true,
        timezone: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
        student: {
          select: {
            id: true,
            matricule: true,
            currentLevel: true,
            major: true,
            gpa: true,
          },
        },
        teacher: {
          select: {
            id: true,
            employeeId: true,
            department: true,
            specialization: true,
          },
        },
      },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    // Ajouter l'âge
    if (user.dateOfBirth) {
      user.age = calculateAge(user.dateOfBirth);
    }

    return user;
  }

  /**
   * Obtenir un utilisateur par username
   */
  async getUserByUsername(username) {
    const user = await prisma.user.findFirst({
      where: {
        username,
        isDeleted: false,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        profilePictureUrl: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    return user;
  }

  /**
   * Obtenir un utilisateur par email
   */
  async getUserByEmail(email) {
    const user = await prisma.user.findFirst({
      where: {
        email,
        isDeleted: false,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        profilePictureUrl: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    return user;
  }

  /**
   * Obtenir tous les utilisateurs avec pagination
   */
  async getAllUsers(queryParams) {
    const { page = 1, limit = 20, search, role, isActive } = queryParams;
    const { skip, take } = getPagination(page, limit);

    // Construire les filtres
    const where = {
      isDeleted: false,
    };

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.roles = { has: role };
    }

    if (typeof isActive !== 'undefined') {
      where.isActive = isActive === 'true' || isActive === true;
    }

    // Compter le total
    const total = await prisma.user.count({ where });

    // Récupérer les utilisateurs
    const users = await prisma.user.findMany({
      where,
      skip,
      take,
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        gender: true,
        phoneNumber: true,
        city: true,
        roles: true,
        profilePictureUrl: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Mettre à jour un utilisateur
   */
  async updateUser(userId, updateData) {
    // Vérifier si l'utilisateur existe
    const existingUser = await prisma.user.findFirst({
      where: { id: userId, isDeleted: false },
    });

    if (!existingUser) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    // Si l'email change, vérifier qu'il n'existe pas déjà
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: updateData.email },
      });

      if (emailExists) {
        throw new ApiError(400, 'Cet email est déjà utilisé');
      }
    }

    // Mettre à jour
    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        middleName: true,
        gender: true,
        dateOfBirth: true,
        phoneNumber: true,
        address: true,
        city: true,
        region: true,
        profilePictureUrl: true,
        roles: true,
        isActive: true,
        updatedAt: true,
      },
    });

    logger.info(`Utilisateur mis à jour: ${userId}`);

    return user;
  }

  /**
   * Activer un utilisateur
   */
  async activateUser(userId) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isActive: true },
      select: {
        id: true,
        username: true,
        email: true,
        isActive: true,
      },
    });

    logger.info(`Utilisateur activé: ${userId}`);

    return user;
  }

  /**
   * Désactiver un utilisateur
   */
  async deactivateUser(userId) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
      select: {
        id: true,
        username: true,
        email: true,
        isActive: true,
      },
    });

    logger.info(`Utilisateur désactivé: ${userId}`);

    return user;
  }

  /**
   * Supprimer un utilisateur (soft delete)
   */
  async deleteUser(userId) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    logger.info(`Utilisateur supprimé: ${userId}`);

    return { message: 'Utilisateur supprimé avec succès' };
  }

  /**
   * Ajouter un rôle
   */
  async addRole(userId, role) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { roles: true },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    if (user.roles.includes(role)) {
      throw new ApiError(400, 'L\'utilisateur a déjà ce rôle');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        roles: {
          push: role,
        },
      },
      select: {
        id: true,
        username: true,
        roles: true,
      },
    });

    logger.info(`Rôle ajouté: ${userId} - ${role}`);

    return updatedUser;
  }

  /**
   * Retirer un rôle
   */
  async removeRole(userId, role) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { roles: true },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    if (!user.roles.includes(role)) {
      throw new ApiError(400, 'L\'utilisateur n\'a pas ce rôle');
    }

    const newRoles = user.roles.filter((r) => r !== role);

    if (newRoles.length === 0) {
      throw new ApiError(400, 'L\'utilisateur doit avoir au moins un rôle');
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        roles: newRoles,
      },
      select: {
        id: true,
        username: true,
        roles: true,
      },
    });

    logger.info(`Rôle retiré: ${userId} - ${role}`);

    return updatedUser;
  }

  /**
   * Obtenir les statistiques utilisateurs
   */
  async getUserStatistics() {
    const total = await prisma.user.count({ where: { isDeleted: false } });
    const active = await prisma.user.count({
      where: { isActive: true, isDeleted: false },
    });
    const verified = await prisma.user.count({
      where: { isEmailVerified: true, isDeleted: false },
    });

    // Statistiques par rôle
    const roleStats = await prisma.user.groupBy({
      by: ['roles'],
      where: { isDeleted: false },
      _count: true,
    });

    return {
      total,
      active,
      verified,
      inactive: total - active,
      roleStats,
    };
  }
}

module.exports = new UserService();
