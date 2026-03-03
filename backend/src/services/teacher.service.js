const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, generateTeacherEmployeeId } = require('../utils/helpers');
const logger = require('../utils/logger');

class TeacherService {
  /**
   * Créer un enseignant
   */
  async createTeacher(teacherData) {
    const { userId, ...otherData } = teacherData;

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    // Vérifier que l'utilisateur n'est pas déjà un enseignant
    const existingTeacher = await prisma.teacher.findUnique({
      where: { userId },
    });

    if (existingTeacher) {
      throw new ApiError(400, 'Cet utilisateur est déjà enregistré comme enseignant');
    }

    // Générer l'ID employé
    const currentYear = new Date().getFullYear();
    const lastTeacher = await prisma.teacher.findFirst({
      where: {
        employeeId: {
          startsWith: `PROF-${currentYear}`,
        },
      },
      orderBy: {
        employeeId: 'desc',
      },
    });

    let sequence = 1;
    if (lastTeacher) {
      const lastSequence = parseInt(lastTeacher.employeeId.split('-')[2]);
      sequence = lastSequence + 1;
    }

    const employeeId = generateTeacherEmployeeId(currentYear, sequence);

    // Créer l'enseignant
    const teacher = await prisma.teacher.create({
      data: {
        userId,
        employeeId,
        ...otherData,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            firstName: true,
            lastName: true,
            profilePictureUrl: true,
          },
        },
        establishment: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    logger.info(`Enseignant créé: ${teacher.id} - ${teacher.employeeId}`);

    return teacher;
  }

  /**
   * Obtenir un enseignant par ID
   */
  async getTeacherById(teacherId) {
    const teacher = await prisma.teacher.findFirst({
      where: {
        id: teacherId,
        isDeleted: false,
      },
      include: {
        user: {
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
            profilePictureUrl: true,
          },
        },
        establishment: {
          select: {
            id: true,
            name: true,
            code: true,
            city: true,
          },
        },
        courses: {
          where: { isDeleted: false, isActive: true },
          select: {
            id: true,
            name: true,
            courseCode: true,
            credits: true,
            currentEnrollmentCount: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new ApiError(404, 'Enseignant non trouvé');
    }

    return teacher;
  }

  /**
   * Obtenir un enseignant par employeeId
   */
  async getTeacherByEmployeeId(employeeId) {
    const teacher = await prisma.teacher.findFirst({
      where: {
        employeeId,
        isDeleted: false,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            firstName: true,
            lastName: true,
            profilePictureUrl: true,
          },
        },
        establishment: true,
      },
    });

    if (!teacher) {
      throw new ApiError(404, 'Enseignant non trouvé');
    }

    return teacher;
  }

  /**
   * Obtenir tous les enseignants avec pagination
   */
  async getAllTeachers(queryParams) {
    const { page = 1, limit = 20, search, establishmentId, department, isActive } = queryParams;
    const { skip, take } = getPagination(page, limit);

    // Construire les filtres
    const where = {
      isDeleted: false,
    };

    if (search) {
      where.OR = [
        { employeeId: { contains: search, mode: 'insensitive' } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { specialization: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (establishmentId) {
      where.establishmentId = establishmentId;
    }

    if (department) {
      where.department = { contains: department, mode: 'insensitive' };
    }

    if (typeof isActive !== 'undefined') {
      where.isActive = isActive === 'true' || isActive === true;
    }

    // Compter le total
    const total = await prisma.teacher.count({ where });

    // Récupérer les enseignants
    const teachers = await prisma.teacher.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            profilePictureUrl: true,
          },
        },
        establishment: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            courses: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: teachers,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Mettre à jour un enseignant
   */
  async updateTeacher(teacherId, updateData) {
    const existingTeacher = await prisma.teacher.findFirst({
      where: { id: teacherId, isDeleted: false },
    });

    if (!existingTeacher) {
      throw new ApiError(404, 'Enseignant non trouvé');
    }

    const teacher = await prisma.teacher.update({
      where: { id: teacherId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        establishment: true,
      },
    });

    logger.info(`Enseignant mis à jour: ${teacherId}`);

    return teacher;
  }

  /**
   * Promouvoir comme chef de département
   */
  async promoteAsDepartmentHead(teacherId) {
    const teacher = await prisma.teacher.findFirst({
      where: { id: teacherId, isDeleted: false },
    });

    if (!teacher) {
      throw new ApiError(404, 'Enseignant non trouvé');
    }

    // Vérifier si un chef de département existe déjà pour ce département
    if (teacher.department) {
      const existingHead = await prisma.teacher.findFirst({
        where: {
          department: teacher.department,
          isDepartmentHead: true,
          isDeleted: false,
          id: { not: teacherId },
        },
      });

      if (existingHead) {
        throw new ApiError(
          400,
          'Un chef de département existe déjà pour ce département'
        );
      }
    }

    const updatedTeacher = await prisma.teacher.update({
      where: { id: teacherId },
      data: { isDepartmentHead: true },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info(`Enseignant promu chef de département: ${teacherId}`);

    return updatedTeacher;
  }

  /**
   * Rétrograder du poste de chef de département
   */
  async demoteFromDepartmentHead(teacherId) {
    const updatedTeacher = await prisma.teacher.update({
      where: { id: teacherId },
      data: { isDepartmentHead: false },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info(`Enseignant rétrogradé: ${teacherId}`);

    return updatedTeacher;
  }

  /**
   * Supprimer un enseignant
   */
  async deleteTeacher(teacherId) {
    await prisma.teacher.update({
      where: { id: teacherId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    logger.info(`Enseignant supprimé: ${teacherId}`);

    return { message: 'Enseignant supprimé avec succès' };
  }

  /**
   * Obtenir les statistiques enseignants
   */
  async getTeacherStatistics() {
    const total = await prisma.teacher.count({ where: { isDeleted: false } });
    const active = await prisma.teacher.count({
      where: { isActive: true, isDeleted: false },
    });
    const departmentHeads = await prisma.teacher.count({
      where: { isDepartmentHead: true, isDeleted: false },
    });

    // Moyenne d'expérience
    const avgExperience = await prisma.teacher.aggregate({
      where: { isDeleted: false, experienceYears: { not: null } },
      _avg: {
        experienceYears: true,
      },
    });

    return {
      total,
      active,
      departmentHeads,
      averageExperience: Math.round(avgExperience._avg.experienceYears || 0),
    };
  }
}

module.exports = new TeacherService();
