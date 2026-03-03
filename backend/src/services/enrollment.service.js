const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, calculateLetterGrade, calculateGradePoints } = require('../utils/helpers');
const logger = require('../utils/logger');

class EnrollmentService {
  /**
   * Inscrire un étudiant à un cours
   */
  async enrollStudent(enrollmentData) {
    const { studentId, courseId, ...otherData } = enrollmentData;

    // Vérifier que l'étudiant existe
    const student = await prisma.student.findFirst({
      where: { id: studentId, isDeleted: false },
    });

    if (!student) {
      throw new ApiError(404, 'Étudiant non trouvé');
    }

    // Vérifier que le cours existe
    const course = await prisma.course.findFirst({
      where: { id: courseId, isDeleted: false, isActive: true },
    });

    if (!course) {
      throw new ApiError(404, 'Cours non trouvé ou inactif');
    }

    // Vérifier que l'étudiant n'est pas déjà inscrit
    const existingEnrollment = await prisma.enrollment.findFirst({
      where: {
        studentId,
        courseId,
        isDeleted: false,
      },
    });

    if (existingEnrollment) {
      throw new ApiError(400, 'L\'étudiant est déjà inscrit à ce cours');
    }

    // Vérifier que le cours n'est pas complet
    if (course.maxStudents && course.currentEnrollmentCount >= course.maxStudents) {
      throw new ApiError(400, 'Le cours est complet. Aucune place disponible.');
    }

    // Créer l'inscription
    const enrollment = await prisma.enrollment.create({
      data: {
        studentId,
        courseId,
        ...otherData,
      },
      include: {
        student: {
          select: {
            id: true,
            matricule: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        course: {
          select: {
            id: true,
            courseCode: true,
            name: true,
            credits: true,
          },
        },
      },
    });

    // Incrémenter le compteur d'inscriptions du cours
    await prisma.course.update({
      where: { id: courseId },
      data: {
        currentEnrollmentCount: {
          increment: 1,
        },
      },
    });

    logger.info(`Inscription créée: Étudiant ${studentId} - Cours ${courseId}`);

    return enrollment;
  }

  /**
   * Obtenir une inscription par ID
   */
  async getEnrollmentById(enrollmentId) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        id: enrollmentId,
        isDeleted: false,
      },
      include: {
        student: {
          select: {
            id: true,
            matricule: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        course: {
          select: {
            id: true,
            courseCode: true,
            name: true,
            credits: true,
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
        },
      },
    });

    if (!enrollment) {
      throw new ApiError(404, 'Inscription non trouvée');
    }

    return enrollment;
  }

  /**
   * Obtenir les inscriptions d'un étudiant
   */
  async getEnrollmentsByStudent(studentId, queryParams = {}) {
    const { page = 1, limit = 20, status } = queryParams;
    const { skip, take } = getPagination(page, limit);

    const where = {
      studentId,
      isDeleted: false,
    };

    if (status) {
      where.status = status;
    }

    const total = await prisma.enrollment.count({ where });

    const enrollments = await prisma.enrollment.findMany({
      where,
      skip,
      take,
      include: {
        course: {
          select: {
            id: true,
            courseCode: true,
            name: true,
            credits: true,
            semester: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: enrollments,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Obtenir les inscriptions d'un cours
   */
  async getEnrollmentsByCourse(courseId, queryParams = {}) {
    const { page = 1, limit = 20, status } = queryParams;
    const { skip, take } = getPagination(page, limit);

    const where = {
      courseId,
      isDeleted: false,
    };

    if (status) {
      where.status = status;
    }

    const total = await prisma.enrollment.count({ where });

    const enrollments = await prisma.enrollment.findMany({
      where,
      skip,
      take,
      include: {
        student: {
          select: {
            id: true,
            matricule: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: enrollments,
      pagination: {
        total,
        page: Number(page),
        limit: Number(take),
        pages: Math.ceil(total / take),
      },
    };
  }

  /**
   * Mettre à jour une inscription
   */
  async updateEnrollment(enrollmentId, updateData) {
    const existingEnrollment = await prisma.enrollment.findFirst({
      where: { id: enrollmentId, isDeleted: false },
    });

    if (!existingEnrollment) {
      throw new ApiError(404, 'Inscription non trouvée');
    }

    // Si on met à jour la note, calculer la note lettre et les points
    if (updateData.grade !== undefined) {
      updateData.letterGrade = calculateLetterGrade(updateData.grade);
      updateData.gradePoints = calculateGradePoints(updateData.grade);
      updateData.isPassed = updateData.grade >= 10;
    }

    const enrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: updateData,
      include: {
        student: {
          select: {
            id: true,
            matricule: true,
          },
        },
        course: {
          select: {
            id: true,
            courseCode: true,
            name: true,
          },
        },
      },
    });

    logger.info(`Inscription mise à jour: ${enrollmentId}`);

    return enrollment;
  }

  /**
   * Compléter une inscription avec note finale
   */
  async completeEnrollment(enrollmentId, finalGrade) {
    const enrollment = await this.getEnrollmentById(enrollmentId);

    if (enrollment.status === 'COMPLETED') {
      throw new ApiError(400, 'Cette inscription est déjà complétée');
    }

    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        status: 'COMPLETED',
        grade: finalGrade,
        letterGrade: calculateLetterGrade(finalGrade),
        gradePoints: calculateGradePoints(finalGrade),
        isPassed: finalGrade >= 10,
        completionDate: new Date(),
      },
      include: {
        student: true,
        course: true,
      },
    });

    logger.info(`Inscription complétée: ${enrollmentId} - Note: ${finalGrade}`);

    return updatedEnrollment;
  }

  /**
   * Retirer une inscription
   */
  async withdrawEnrollment(enrollmentId, reason) {
    const enrollment = await this.getEnrollmentById(enrollmentId);

    if (enrollment.status === 'WITHDRAWN') {
      throw new ApiError(400, 'Cette inscription est déjà retirée');
    }

    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        status: 'WITHDRAWN',
        withdrawalDate: new Date(),
        withdrawalReason: reason,
      },
    });

    // Décrémenter le compteur du cours
    await prisma.course.update({
      where: { id: enrollment.courseId },
      data: {
        currentEnrollmentCount: {
          decrement: 1,
        },
      },
    });

    logger.info(`Inscription retirée: ${enrollmentId}`);

    return updatedEnrollment;
  }

  /**
   * Marquer la présence
   */
  async markAttendance(enrollmentId) {
    const enrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        attendanceCount: {
          increment: 1,
        },
      },
    });

    // Calculer le pourcentage
    const totalSessions = enrollment.attendanceCount + enrollment.absenceCount;
    const attendancePercentage = (enrollment.attendanceCount / totalSessions) * 100;

    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { attendancePercentage },
    });

    return enrollment;
  }

  /**
   * Marquer l'absence
   */
  async markAbsence(enrollmentId) {
    const enrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        absenceCount: {
          increment: 1,
        },
      },
    });

    // Calculer le pourcentage
    const totalSessions = enrollment.attendanceCount + enrollment.absenceCount;
    const attendancePercentage = (enrollment.attendanceCount / totalSessions) * 100;

    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { attendancePercentage },
    });

    return enrollment;
  }

  /**
   * Supprimer une inscription
   */
  async deleteEnrollment(enrollmentId) {
    const enrollment = await this.getEnrollmentById(enrollmentId);

    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    // Décrémenter le compteur du cours si l'inscription était active
    if (enrollment.status === 'ACTIVE') {
      await prisma.course.update({
        where: { id: enrollment.courseId },
        data: {
          currentEnrollmentCount: {
            decrement: 1,
          },
        },
      });
    }

    logger.info(`Inscription supprimée: ${enrollmentId}`);

    return { message: 'Inscription supprimée avec succès' };
  }

  /**
   * Obtenir les statistiques d'inscriptions
   */
  async getEnrollmentStatistics() {
    const total = await prisma.enrollment.count({ where: { isDeleted: false } });
    const active = await prisma.enrollment.count({
      where: { status: 'ACTIVE', isDeleted: false },
    });
    const completed = await prisma.enrollment.count({
      where: { status: 'COMPLETED', isDeleted: false },
    });
    const withdrawn = await prisma.enrollment.count({
      where: { status: 'WITHDRAWN', isDeleted: false },
    });

    return {
      total,
      active,
      completed,
      withdrawn,
    };
  }
}

module.exports = new EnrollmentService();
