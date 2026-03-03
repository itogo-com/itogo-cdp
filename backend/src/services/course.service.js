const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination } = require('../utils/helpers');
const logger = require('../utils/logger');

class CourseService {
  /**
   * Créer un cours
   */
  async createCourse(courseData) {
    const { courseCode, teacherId, establishmentId, ...otherData } = courseData;

    // Vérifier si le code du cours existe déjà
    const existingCourse = await prisma.course.findUnique({
      where: { courseCode },
    });

    if (existingCourse) {
      throw new ApiError(400, 'Un cours avec ce code existe déjà');
    }

    // Vérifier que l'enseignant existe (si fourni)
    if (teacherId) {
      const teacher = await prisma.teacher.findFirst({
        where: { id: teacherId, isDeleted: false },
      });

      if (!teacher) {
        throw new ApiError(404, 'Enseignant non trouvé');
      }
    }

    // Vérifier que l'établissement existe (si fourni)
    if (establishmentId) {
      const establishment = await prisma.establishment.findFirst({
        where: { id: establishmentId, isDeleted: false },
      });

      if (!establishment) {
        throw new ApiError(404, 'Établissement non trouvé');
      }
    }

    // Créer le cours
    const course = await prisma.course.create({
      data: {
        courseCode,
        teacherId,
        establishmentId,
        ...otherData,
      },
      include: {
        teacher: {
          select: {
            id: true,
            employeeId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        establishment: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    logger.info(`Cours créé: ${course.id} - ${course.courseCode}`);

    return course;
  }

  /**
   * Obtenir un cours par ID
   */
  async getCourseById(courseId) {
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        isDeleted: false,
      },
      include: {
        teacher: {
          select: {
            id: true,
            employeeId: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        establishment: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });

    if (!course) {
      throw new ApiError(404, 'Cours non trouvé');
    }

    return course;
  }

  /**
   * Obtenir un cours par code
   */
  async getCourseByCourseCode(courseCode) {
    const course = await prisma.course.findFirst({
      where: {
        courseCode,
        isDeleted: false,
      },
      include: {
        teacher: {
          select: {
            id: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new ApiError(404, 'Cours non trouvé');
    }

    return course;
  }

  /**
   * Obtenir tous les cours avec pagination
   */
  async getAllCourses(queryParams) {
    const {
      page = 1,
      limit = 20,
      search,
      teacherId,
      establishmentId,
      semester,
      level,
      isActive,
    } = queryParams;
    const { skip, take } = getPagination(page, limit);

    // Construire les filtres
    const where = {
      isDeleted: false,
    };

    if (search) {
      where.OR = [
        { courseCode: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (teacherId) {
      where.teacherId = teacherId;
    }

    if (establishmentId) {
      where.establishmentId = establishmentId;
    }

    if (semester) {
      where.semester = semester;
    }

    if (level) {
      where.level = level;
    }

    if (typeof isActive !== 'undefined') {
      where.isActive = isActive === 'true' || isActive === true;
    }

    // Compter le total
    const total = await prisma.course.count({ where });

    // Récupérer les cours
    const courses = await prisma.course.findMany({
      where,
      skip,
      take,
      include: {
        teacher: {
          select: {
            id: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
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
            enrollments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Mettre à jour un cours
   */
  async updateCourse(courseId, updateData) {
    const existingCourse = await prisma.course.findFirst({
      where: { id: courseId, isDeleted: false },
    });

    if (!existingCourse) {
      throw new ApiError(404, 'Cours non trouvé');
    }

    const course = await prisma.course.update({
      where: { id: courseId },
      data: updateData,
      include: {
        teacher: {
          select: {
            id: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    logger.info(`Cours mis à jour: ${courseId}`);

    return course;
  }

  /**
   * Supprimer un cours
   */
  async deleteCourse(courseId) {
    // Vérifier s'il y a des inscriptions actives
    const activeEnrollments = await prisma.enrollment.count({
      where: {
        courseId,
        status: 'ACTIVE',
        isDeleted: false,
      },
    });

    if (activeEnrollments > 0) {
      throw new ApiError(
        400,
        'Impossible de supprimer un cours avec des inscriptions actives'
      );
    }

    await prisma.course.update({
      where: { id: courseId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    logger.info(`Cours supprimé: ${courseId}`);

    return { message: 'Cours supprimé avec succès' };
  }

  /**
   * Obtenir les cours disponibles (avec places)
   */
  async getAvailableCourses() {
    const courses = await prisma.course.findMany({
      where: {
        isDeleted: false,
        isActive: true,
        OR: [
          { maxStudents: null },
          {
            currentEnrollmentCount: {
              lt: prisma.course.fields.maxStudents,
            },
          },
        ],
      },
      select: {
        id: true,
        courseCode: true,
        name: true,
        credits: true,
        maxStudents: true,
        currentEnrollmentCount: true,
        teacher: {
          select: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    return courses;
  }

  /**
   * Obtenir les statistiques cours
   */
  async getCourseStatistics() {
    const total = await prisma.course.count({ where: { isDeleted: false } });
    const active = await prisma.course.count({
      where: { isActive: true, isDeleted: false },
    });
    const online = await prisma.course.count({
      where: { isOnline: true, isDeleted: false },
    });

    // Total d'inscriptions
    const totalEnrollments = await prisma.enrollment.count({
      where: { isDeleted: false },
    });

    return {
      total,
      active,
      online,
      inPerson: total - online,
      totalEnrollments,
    };
  }
}

module.exports = new CourseService();
