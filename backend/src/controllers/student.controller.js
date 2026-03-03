const studentService = require('../services/student.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');

class StudentController {
  /**
   * @desc    Créer un étudiant
   * @route   POST /api/v1/students
   * @access  Private (Admin)
   */
  createStudent = catchAsync(async (req, res) => {
    const student = await studentService.createStudent(req.body);

    res.status(201).json(new ApiResponse(201, 'Étudiant créé avec succès', student));
  });

  /**
   * @desc    Obtenir tous les étudiants
   * @route   GET /api/v1/students
   * @access  Private
   */
  getAllStudents = catchAsync(async (req, res) => {
    const result = await studentService.getAllStudents(req.query);

    res.status(200).json(new ApiResponse(200, 'Étudiants récupérés', result));
  });

  /**
   * @desc    Obtenir un étudiant par ID
   * @route   GET /api/v1/students/:id
   * @access  Private
   */
  getStudentById = catchAsync(async (req, res) => {
    const student = await studentService.getStudentById(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Étudiant récupéré', student));
  });

  /**
   * @desc    Obtenir un étudiant par matricule
   * @route   GET /api/v1/students/matricule/:matricule
   * @access  Private
   */
  getStudentByMatricule = catchAsync(async (req, res) => {
    const student = await studentService.getStudentByMatricule(req.params.matricule);

    res.status(200).json(new ApiResponse(200, 'Étudiant récupéré', student));
  });

  /**
   * @desc    Mettre à jour un étudiant
   * @route   PUT /api/v1/students/:id
   * @access  Private
   */
  updateStudent = catchAsync(async (req, res) => {
    const student = await studentService.updateStudent(req.params.id, req.body);

    res.status(200).json(new ApiResponse(200, 'Étudiant mis à jour', student));
  });

  /**
   * @desc    Calculer le GPA d'un étudiant
   * @route   POST /api/v1/students/:id/calculate-gpa
   * @access  Private
   */
  calculateGPA = catchAsync(async (req, res) => {
    const gpa = await studentService.calculateGPA(req.params.id);

    res.status(200).json(new ApiResponse(200, 'GPA calculé', { gpa }));
  });

  /**
   * @desc    Supprimer un étudiant
   * @route   DELETE /api/v1/students/:id
   * @access  Private (Admin)
   */
  deleteStudent = catchAsync(async (req, res) => {
    await studentService.deleteStudent(req.params.id);

    res.status(200).json(new ApiResponse(200, 'Étudiant supprimé'));
  });

  /**
   * @desc    Obtenir les statistiques étudiants
   * @route   GET /api/v1/students/statistics
   * @access  Private (Admin)
   */
  getStudentStatistics = catchAsync(async (req, res) => {
    const stats = await studentService.getStudentStatistics();

    res.status(200).json(new ApiResponse(200, 'Statistiques récupérées', stats));
  });
}

module.exports = new StudentController();
