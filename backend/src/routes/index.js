const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const studentRoutes = require('./student.routes');
const teacherRoutes = require('./teacher.routes');
const courseRoutes = require('./course.routes');
const enrollmentRoutes = require('./enrollment.routes');

const router = express.Router();

/**
 * Routes principales de l'API
 */
const routes = [
  {
    path: '/auth',
    route: authRoutes,
  },
  {
    path: '/users',
    route: userRoutes,
  },
  {
    path: '/students',
    route: studentRoutes,
  },
  {
    path: '/teachers',
    route: teacherRoutes,
  },
  {
    path: '/courses',
    route: courseRoutes,
  },
  {
    path: '/enrollments',
    route: enrollmentRoutes,
  },
];

// Enregistrer les routes
routes.forEach((route) => {
  router.use(route.path, route.route);
});

// Route de test
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API iTogo CDP - Serveur opérationnel',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
