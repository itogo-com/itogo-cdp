const enrollmentService = require('../services/enrollment.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');

class EnrollmentController {
  /**
   * @desc    Inscrire un étudiant à un cours
   * @route   POST /api/v1/enrollments
   * @access  Private (Admin, Student)
   */
  enrollStudent = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.enrollStudent(req.body);

    res.status(201).json(new ApiResponse(201, 'Inscription créée avec succès', enrollment));
  });

  /**
   * @desc    Obtenir une inscription par ID
   * @route   GET /api/v1/enrollments/:id
   * @access  Private
   */
  getEnrollmentById = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.getEnrollmentById(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Inscription récupérée', enrollment));
  });

  /**
   * @desc    Obtenir les inscriptions d'un étudiant
   * @route   GET /api/v1/enrollments/student/:studentId
   * @access  Private
   */
  getEnrollmentsByStudent = catchAsync(async (req, res) => {
    const result = await enrollmentService.getEnrollmentsByStudent(
      req.params.studentId,
      req.query
    );

    res.status(200).json(new ApiResponse(200, 'Inscriptions récupérées', result));
  });

  /**
   * @desc    Obtenir les inscriptions d'un cours
   * @route   GET /api/v1/enrollments/course/:courseId
   * @access  Private
   */
  getEnrollmentsByCourse = catchAsync(async (req, res) => {
    const result = await enrollmentService.getEnrollmentsByCourse(req.params.courseId, req.query);

    res.status(200).json(new ApiResponse(200, 'Inscriptions récupérées', result));
  });

  /**
   * @desc    Mettre à jour une inscription
   * @route   PUT /api/v1/enrollments/:id
   * @access  Private
   */
  updateEnrollment = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.updateEnrollment(req.params.id, req.body);

    res.status(200).json(new ApiResponse(200, 'Inscription mise à jour', enrollment));
  });

  /**
   * @desc    Compléter une inscription
   * @route   PATCH /api/v1/enrollments/:id/complete
   * @access  Private (Teacher, Admin)
   */
  completeEnrollment = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.completeEnrollment(
      req.params.id,
      req.body.finalGrade
    );

    res.status(200).json(new ApiResponse(200, 'Inscription complétée', enrollment));
  });

  /**
   * @desc    Retirer une inscription
   * @route   PATCH /api/v1/enrollments/:id/withdraw
   * @access  Private (Student, Admin)
   */
  withdrawEnrollment = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.withdrawEnrollment(
      req.params.id,
      req.body.reason
    );

    res.status(200).json(new ApiResponse(200, 'Inscription retirée', enrollment));
  });

  /**
   * @desc    Marquer la présence
   * @route   PATCH /api/v1/enrollments/:id/attendance
   * @access  Private (Teacher)
   */
  markAttendance = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.markAttendance(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Présence marquée', enrollment));
  });

  /**
   * @desc    Marquer l'absence
   * @route   PATCH /api/v1/enrollments/:id/absence
   * @access  Private (Teacher)
   */
  markAbsence = catchAsync(async (req, res) => {
    const enrollment = await enrollmentService.markAbsence(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Absence marquée', enrollment));
  });

  /**
   * @desc    Supprimer une inscription
   * @route   DELETE /api/v1/enrollments/:id
   * @access  Private (Admin)
   */
  deleteEnrollment = catchAsync(async (req, res) => {
    await enrollmentService.deleteEnrollment(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Inscription supprimée'));
  });

  /**
   * @desc    Obtenir les statistiques d'inscriptions
   * @route   GET /api/v1/enrollments/statistics
   * @access  Private (Admin)
   */
  getEnrollmentStatistics = catchAsync(async (req, res) => {
    const stats = await enrollmentService.getEnrollmentStatistics();

    res.status(200).json(new ApiResponse(200, 'Statistiques récupérées', stats));
  });
}

module.exports = new EnrollmentController();
