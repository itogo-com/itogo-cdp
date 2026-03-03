const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, generateStudentMatricule } = require('../utils/helpers');
const logger = require('../utils/logger');

class StudentService {
  /**
   * Créer un étudiant
   */
  async createStudent(studentData) {
    const { userId, ...otherData } = studentData;

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError(404, 'Utilisateur non trouvé');
    }

    // Vérifier que l'utilisateur n'est pas déjà un étudiant
    const existingStudent = await prisma.student.findUnique({
      where: { userId },
    });

    if (existingStudent) {
      throw new ApiError(400, 'Cet utilisateur est déjà enregistré comme étudiant');
    }

    // Générer le matricule
    const currentYear = new Date().getFullYear();
    const lastStudent = await prisma.student.findFirst({
      where: {
        matricule: {
          startsWith: `EST-${currentYear}`,
        },
      },
      orderBy: {
        matricule: 'desc',
      },
    });

    let sequence = 1;
    if (lastStudent) {
      const lastSequence = parseInt(lastStudent.matricule.split('-')[2]);
      sequence = lastSequence + 1;
    }

    const matricule = generateStudentMatricule(currentYear, sequence);

    // Créer l'étudiant
    const student = await prisma.student.create({
      data: {
        userId,
        matricule,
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

    logger.info(`Étudiant créé: ${student.id} - ${student.matricule}`);

    return student;
  }

  /**
   * Obtenir un étudiant par ID
   */
  async getStudentById(studentId) {
    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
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
        enrollments: {
          where: { isDeleted: false },
          select: {
            id: true,
            status: true,
            course: {
              select: {
                id: true,
                name: true,
                courseCode: true,
                credits: true,
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new ApiError(404, 'Étudiant non trouvé');
    }

    return student;
  }

  /**
   * Obtenir un étudiant par matricule
   */
  async getStudentByMatricule(matricule) {
    const student = await prisma.student.findFirst({
      where: {
        matricule,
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

    if (!student) {
      throw new ApiError(404, 'Étudiant non trouvé');
    }

    return student;
  }

  /**
   * Obtenir tous les étudiants avec pagination
   */
  async getAllStudents(queryParams) {
    const { page = 1, limit = 20, search, establishmentId, level, major, isActive } = queryParams;
    const { skip, take } = getPagination(page, limit);

    // Construire les filtres
    const where = {
      isDeleted: false,
    };

    if (search) {
      where.OR = [
        { matricule: { contains: search, mode: 'insensitive' } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (establishmentId) {
      where.establishmentId = establishmentId;
    }

    if (level) {
      where.currentLevel = level;
    }

    if (major) {
      where.major = { contains: major, mode: 'insensitive' };
    }

    if (typeof isActive !== 'undefined') {
      where.isActive = isActive === 'true' || isActive === true;
    }

    // Compter le total
    const total = await prisma.student.count({ where });

    // Récupérer les étudiants
    const students = await prisma.student.findMany({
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
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: students,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Mettre à jour un étudiant
   */
  async updateStudent(studentId, updateData) {
    const existingStudent = await prisma.student.findFirst({
      where: { id: studentId, isDeleted: false },
    });

    if (!existingStudent) {
      throw new ApiError(404, 'Étudiant non trouvé');
    }

    const student = await prisma.student.update({
      where: { id: studentId },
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

    logger.info(`Étudiant mis à jour: ${studentId}`);

    return student;
  }

  /**
   * Calculer et mettre à jour le GPA
   */
  async calculateGPA(studentId) {
    const grades = await prisma.grade.findMany({
      where: {
        studentId,
        isDeleted: false,
      },
      include: {
        course: {
          select: {
            credits: true,
          },
        },
      },
    });

    if (grades.length === 0) {
      return null;
    }

    let totalPoints = 0;
    let totalCredits = 0;

    grades.forEach((grade) => {
      const credits = grade.course.credits || 1;
      totalPoints += grade.score * credits;
      totalCredits += credits;
    });

    const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

    await prisma.student.update({
      where: { id: studentId },
      data: {
        gpa: parseFloat(gpa.toFixed(2)),
        totalCredits,
      },
    });

    logger.info(`GPA calculé pour l'étudiant ${studentId}: ${gpa.toFixed(2)}`);

    return gpa.toFixed(2);
  }

  /**
   * Supprimer un étudiant
   */
  async deleteStudent(studentId) {
    await prisma.student.update({
      where: { id: studentId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    logger.info(`Étudiant supprimé: ${studentId}`);

    return { message: 'Étudiant supprimé avec succès' };
  }

  /**
   * Obtenir les statistiques étudiants
   */
  async getStudentStatistics() {
    const total = await prisma.student.count({ where: { isDeleted: false } });
    const active = await prisma.student.count({
      where: { isActive: true, isDeleted: false },
    });
    const scholarship = await prisma.student.count({
      where: { isScholarship: true, isDeleted: false },
    });

    // Moyenne GPA
    const avgGPA = await prisma.student.aggregate({
      where: { isDeleted: false, gpa: { not: null } },
      _avg: {
        gpa: true,
      },
    });

    return {
      total,
      active,
      scholarship,
      averageGPA: avgGPA._avg.gpa?.toFixed(2) || 0,
    };
  }
}

module.exports = new StudentService();
