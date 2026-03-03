-- ==================== INDEXES POUR AMÉLIORER LES PERFORMANCES ====================

-- Indexes sur les tables utilisateurs
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_is_deleted ON users(is_deleted);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Indexes sur les tables d'audit
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_token_blacklist_expires_at ON token_blacklist(expires_at);

-- Indexes sur les tables académiques
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_establishment_id ON students(establishment_id);
CREATE INDEX IF NOT EXISTS idx_students_matricule ON students(matricule);

CREATE INDEX IF NOT EXISTS idx_teachers_user_id ON teachers(user_id);
CREATE INDEX IF NOT EXISTS idx_teachers_establishment_id ON teachers(establishment_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_student_id ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments(status);

CREATE INDEX IF NOT EXISTS idx_courses_establishment_id ON courses(establishment_id);
CREATE INDEX IF NOT EXISTS idx_courses_teacher_id ON courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_courses_semester ON courses(semester);

CREATE INDEX IF NOT EXISTS idx_grades_enrollment_id ON grades(enrollment_id);
CREATE INDEX IF NOT EXISTS idx_grades_course_id ON grades(course_id);
CREATE INDEX IF NOT EXISTS idx_grades_type ON grades(type);

-- Indexes sur les notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- Indexes sur les documents
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by_id ON documents(uploaded_by_id);
CREATE INDEX IF NOT EXISTS idx_documents_is_deleted ON documents(is_deleted);

-- Indexes sur les établissements
CREATE INDEX IF NOT EXISTS idx_establishments_parent_id ON establishments(parent_id);
CREATE INDEX IF NOT EXISTS idx_establishments_is_deleted ON establishments(is_deleted);

-- Indexes pour les recherches textuelles (si nécessaire)
CREATE INDEX IF NOT EXISTS idx_users_fulltext ON users USING GIN(to_tsvector('french', first_name || ' ' || last_name));
CREATE INDEX IF NOT EXISTS idx_courses_fulltext ON courses USING GIN(to_tsvector('french', name || ' ' || description));

-- ==================== STATISTIQUES ====================

-- Analyser les tables pour générer les statistiques
ANALYZE users;
ANALYZE students;
ANALYZE teachers;
ANALYZE enrollments;
ANALYZE courses;
ANALYZE grades;
ANALYZE notifications;
ANALYZE documents;
ANALYZE establishments;
ANALYZE user_sessions;
ANALYZE token_blacklist;
