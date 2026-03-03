const courseService = require("../services/course.service");
const catchAsync = require("../utils/catchAsync");
const ApiResponse = require("../utils/ApiResponse");

class CourseController {
  /**
   * @desc    Créer un cours
   * @route   POST /api/v1/courses
   * @access  Private (Admin, Teacher)
   */
  createCourse = catchAsync(async (req, res) => {
    const course = await courseService.createCourse(req.body);

    res.status(201).json(new ApiResponse(201, "Cours créé avec succès", course));
  });

  /**
   * @desc    Obtenir tous les cours
   * @route   GET /api/v1/courses
   * @access  Private
   */
  getAllCourses = catchAsync(async (req, res) => {
    const result = await courseService.getAllCourses(req.query);

    res.status(200).json(new ApiResponse(200, "Cours récupérés", result));
  });

  /**
   * @desc    Obtenir un cours par ID
   * @route   GET /api/v1/courses/:id
   * @access  Private
   */
  getCourseById = catchAsync(async (req, res) => {
    const course = await courseService.getCourseById(req.params.id);

    res.status(200).json(new ApiResponse(200, "Cours récupéré", course));
  });

  /**
   * @desc    Obtenir un cours par code
   * @route   GET /api/v1/courses/code/:courseCode
   * @access  Private
   */
  getCourseByCourseCode = catchAsync(async (req, res) => {
    const course = await courseService.getCourseByCourseCode(req.params.courseCode);

    res.status(200).json(new ApiResponse(200, "Cours récupéré", course));
  });

  /**
   * @desc    Obtenir les cours disponibles
   * @route   GET /api/v1/courses/available
   * @access  Private (Student)
   */
  getAvailableCourses = catchAsync(async (req, res) => {
    const courses = await courseService.getAvailableCourses();

    res.status(200).json(new ApiResponse(200, "Cours disponibles récupérés", courses));
  });

  /**
   * @desc    Mettre à jour un cours
   * @route   PUT /api/v1/courses/:id
   * @access  Private (Admin, Teacher)
   */
  updateCourse = catchAsync(async (req, res) => {
    const course = await courseService.updateCourse(req.params.id, req.body);

    res.status(200).json(new ApiResponse(200, "Cours mis à jour", course));
  });

  /**
   * @desc    Supprimer un cours
   * @route   DELETE /api/v1/courses/:id
   * @access  Private (Admin)
   */
  deleteCourse = catchAsync(async (req, res) => {
    await courseService.deleteCourse(req.params.id);

    res.status(200).json(new ApiResponse(200, "Cours supprimé"));
  });

  /**
   * @desc    Obtenir les statistiques cours
   * @route   GET /api/v1/courses/statistics
   * @access  Private (Admin)
   */
  getCourseStatistics = catchAsync(async (req, res) => {
    const stats = await courseService.getCourseStatistics();

    res.status(200).json(new ApiResponse(200, "Statistiques récupérées", stats));
  });
}

module.exports = new CourseController();
