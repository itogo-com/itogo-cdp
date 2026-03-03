-- =====================================================
-- Schéma PostgreSQL – iTogo-CDP (MVP)
-- Architecture : Monolithe modulaire
-- Volumétrie cible : 1 à 3 millions d'étudiants
-- =====================================================

-- =========================
-- UTILISATEURS & SÉCURITÉ
-- =========================

CREATE TABLE users (
    id UUID PRIMARY KEY,
    matricule VARCHAR(50) UNIQUE,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL,
    statut VARCHAR(20) DEFAULT 'ACTIF',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- STRUCTURE ACADÉMIQUE
-- =========================

CREATE TABLE etablissements (
    id UUID PRIMARY KEY,
    code VARCHAR(20) UNIQUE,
    libelle VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE facultes (
    id UUID PRIMARY KEY,
    etablissement_id UUID REFERENCES etablissements(id),
    code VARCHAR(20),
    libelle VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE filieres (
    id UUID PRIMARY KEY,
    faculte_id UUID REFERENCES facultes(id),
    code VARCHAR(20),
    libelle VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE niveaux (
    id UUID PRIMARY KEY,
    filiere_id UUID REFERENCES filieres(id),
    code VARCHAR(20),
    libelle VARCHAR(100),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE classes (
    id UUID PRIMARY KEY,
    niveau_id UUID REFERENCES niveaux(id),
    code VARCHAR(20),
    libelle VARCHAR(100),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE matieres (
    id UUID PRIMARY KEY,
    filiere_id UUID REFERENCES filieres(id),
    niveau_id UUID REFERENCES niveaux(id),
    code VARCHAR(20),
    libelle VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE
);

CREATE TABLE annees_academiques (
    id UUID PRIMARY KEY,
    code VARCHAR(20),
    libelle VARCHAR(100),
    actif BOOLEAN DEFAULT TRUE
);

-- =========================
-- INSCRIPTIONS
-- =========================

CREATE TABLE inscriptions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    classe_id UUID REFERENCES classes(id),
    annee_academique_id UUID REFERENCES annees_academiques(id),
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- COURS & ASSOCIATIONS
-- =========================

CREATE TABLE courses (
    id UUID PRIMARY KEY,
    matiere_id UUID REFERENCES matieres(id),
    enseignant_id UUID REFERENCES users(id),
    annee_academique_id UUID REFERENCES annees_academiques(id),
    titre VARCHAR(200),
    description TEXT
);

CREATE TABLE course_classes (
    course_id UUID REFERENCES courses(id),
    classe_id UUID REFERENCES classes(id),
    PRIMARY KEY (course_id, classe_id)
);

-- =========================
-- SUPPORTS PÉDAGOGIQUES
-- =========================

CREATE TABLE course_materials (
    id UUID PRIMARY KEY,
    course_id UUID REFERENCES courses(id),
    titre VARCHAR(200),
    file_path TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- DEVOIRS & NOTES
-- =========================

CREATE TABLE assignments (
    id UUID PRIMARY KEY,
    course_id UUID REFERENCES courses(id),
    classe_id UUID REFERENCES classes(id),
    titre VARCHAR(200),
    date_limite TIMESTAMP
);

CREATE TABLE submissions (
    id UUID PRIMARY KEY,
    assignment_id UUID REFERENCES assignments(id),
    student_id UUID REFERENCES users(id),
    file_path TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE grades (
    id UUID PRIMARY KEY,
    assignment_id UUID REFERENCES assignments(id),
    student_id UUID REFERENCES users(id),
    valeur NUMERIC(5,2),
    commentaire TEXT,
    graded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- EMPLOIS DU TEMPS
-- =========================

CREATE TABLE schedules (
    id UUID PRIMARY KEY,
    classe_id UUID REFERENCES classes(id),
    course_id UUID REFERENCES courses(id),
    jour VARCHAR(20),
    heure_debut TIME,
    heure_fin TIME
);

-- =========================
-- NOTIFICATIONS
-- =========================

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR(50),
    message TEXT,
    lu BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- AUDIT LOGS
-- =========================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100),
    cible VARCHAR(100),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
