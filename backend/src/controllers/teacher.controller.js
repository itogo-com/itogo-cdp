const teacherService = require('../services/teacher.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');

class TeacherController {
  /**
   * @desc    Créer un enseignant
   * @route   POST /api/v1/teachers
   * @access  Private (Admin)
   */
  createTeacher = catchAsync(async (req, res) => {
    const teacher = await teacherService.createTeacher(req.body);

    res.status(201).json(new ApiResponse(201, 'Enseignant créé avec succès', teacher));
  });

  /**
   * @desc    Obtenir tous les enseignants
   * @route   GET /api/v1/teachers
   * @access  Private
   */
  getAllTeachers = catchAsync(async (req, res) => {
    const result = await teacherService.getAllTeachers(req.query);

    res.status(200).json(new ApiResponse(200, 'Enseignants récupérés', result));
  });

  /**
   * @desc    Obtenir un enseignant par ID
   * @route   GET /api/v1/teachers/:id
   * @access  Private
   */
  getTeacherById = catchAsync(async (req, res) => {
    const teacher = await teacherService.getTeacherById(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Enseignant récupéré', teacher));
  });

  /**
   * @desc    Obtenir un enseignant par employeeId
   * @route   GET /api/v1/teachers/employee/:employeeId
   * @access  Private
   */
  getTeacherByEmployeeId = catchAsync(async (req, res) => {
    const teacher = await teacherService.getTeacherByEmployeeId(req.params.employeeId);

    res.status(200).json(new ApiResponse(200, 'Enseignant récupéré', teacher));
  });

  /**
   * @desc    Mettre à jour un enseignant
   * @route   PUT /api/v1/teachers/:id
   * @access  Private
   */
  updateTeacher = catchAsync(async (req, res) => {
    const teacher = await teacherService.updateTeacher(req.params.id, req.body);

    res.status(200).json(new ApiResponse(200, 'Enseignant mis à jour', teacher));
  });

  /**
   * @desc    Promouvoir comme chef de département
   * @route   PATCH /api/v1/teachers/:id/promote
   * @access  Private (Admin)
   */
  promoteAsDepartmentHead = catchAsync(async (req, res) => {
    const teacher = await teacherService.promoteAsDepartmentHead(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Enseignant promu chef de département', teacher));
  });

  /**
   * @desc    Rétrograder du poste de chef
   * @route   PATCH /api/v1/teachers/:id/demote
   * @access  Private (Admin)
   */
  demoteFromDepartmentHead = catchAsync(async (req, res) => {
    const teacher = await teacherService.demoteFromDepartmentHead(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Enseignant rétrogradé', teacher));
  });

  /**
   * @desc    Supprimer un enseignant
   * @route   DELETE /api/v1/teachers/:id
   * @access  Private (Admin)
   */
  deleteTeacher = catchAsync(async (req, res) => {
    await teacherService.deleteTeacher(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Enseignant supprimé'));
  });

  /**
   * @desc    Obtenir les statistiques enseignants
   * @route   GET /api/v1/teachers/statistics
   * @access  Private (Admin)
   */
  getTeacherStatistics = catchAsync(async (req, res) => {
    const stats = await teacherService.getTeacherStatistics();

    res.status(200).json(new ApiResponse(200, 'Statistiques récupérées', stats));
  });
}

module.exports = new TeacherController();
