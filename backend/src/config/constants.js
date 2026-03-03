module.exports = {
  // Rôles
  ROLES: {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    TEACHER: 'TEACHER',
    STUDENT: 'STUDENT',
    PARENT: 'PARENT',
    STAFF: 'STAFF',
    MINISTRY: 'MINISTRY',
  },

  // Statuts d'inscription
  ENROLLMENT_STATUS: {
    PENDING: 'PENDING',
    ACTIVE: 'ACTIVE',
    COMPLETED: 'COMPLETED',
    WITHDRAWN: 'WITHDRAWN',
    SUSPENDED: 'SUSPENDED',
    EXPELLED: 'EXPELLED',
  },

  // Types de notes
  GRADE_TYPES: {
    HOMEWORK: 'HOMEWORK',
    QUIZ: 'QUIZ',
    MIDTERM_EXAM: 'MIDTERM_EXAM',
    FINAL_EXAM: 'FINAL_EXAM',
    PROJECT: 'PROJECT',
    PRACTICAL: 'PRACTICAL',
    PRESENTATION: 'PRESENTATION',
    PARTICIPATION: 'PARTICIPATION',
  },

  // Semestres
  SEMESTERS: {
    FIRST_SEMESTER: 'FIRST_SEMESTER',
    SECOND_SEMESTER: 'SECOND_SEMESTER',
  },

  // Types de notifications
  NOTIFICATION_TYPES: {
    INFO: 'INFO',
    WARNING: 'WARNING',
    ERROR: 'ERROR',
    SUCCESS: 'SUCCESS',
    GRADE: 'GRADE',
    ENROLLMENT: 'ENROLLMENT',
    ANNOUNCEMENT: 'ANNOUNCEMENT',
  },

  // Priorités
  PRIORITIES: {
    LOW: 'LOW',
    NORMAL: 'NORMAL',
    HIGH: 'HIGH',
    URGENT: 'URGENT',
  },

  // Types de documents
  DOCUMENT_TYPES: {
    TRANSCRIPT: 'TRANSCRIPT',
    CERTIFICATE: 'CERTIFICATE',
    ID: 'ID',
    PHOTO: 'PHOTO',
    SYLLABUS: 'SYLLABUS',
    ASSIGNMENT: 'ASSIGNMENT',
    OTHER: 'OTHER',
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },

  // Upload
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
    ALLOWED_DOCUMENT_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
  },

  // Messages
  MESSAGES: {
    SUCCESS: {
      CREATED: 'Créé avec succès',
      UPDATED: 'Mis à jour avec succès',
      DELETED: 'Supprimé avec succès',
      LOGGED_IN: 'Connexion réussie',
      LOGGED_OUT: 'Déconnexion réussie',
      EMAIL_SENT: 'Email envoyé avec succès',
    },
    ERROR: {
      NOT_FOUND: 'Ressource non trouvée',
      ALREADY_EXISTS: 'Ressource existe déjà',
      UNAUTHORIZED: 'Non autorisé',
      FORBIDDEN: 'Accès interdit',
      VALIDATION_ERROR: 'Erreur de validation',
      SERVER_ERROR: 'Erreur serveur',
      INVALID_CREDENTIALS: 'Identifiants invalides',
    },
  },
};
