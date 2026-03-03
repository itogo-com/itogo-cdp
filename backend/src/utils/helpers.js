/**
 * Générer un matricule étudiant
 * @param {number} year - Année
 * @param {number} sequence - Numéro de séquence
 * @returns {string} - Matricule (ex: EST-2026-001234)
 */
const generateStudentMatricule = (year, sequence) => {
  return `EST-${year}-${String(sequence).padStart(6, "0")}`;
};

/**
 * Générer un ID employé enseignant
 * @param {number} year - Année
 * @param {number} sequence - Numéro de séquence
 * @returns {string} - ID employé (ex: PROF-2026-001234)
 */
const generateTeacherEmployeeId = (year, sequence) => {
  return `PROF-${year}-${String(sequence).padStart(6, "0")}`;
};

/**
 * Calculer l'âge à partir de la date de naissance
 * @param {Date} dateOfBirth - Date de naissance
 * @returns {number} - Âge
 */
const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};

/**
 * Calculer la mention selon la note
 * @param {number} score - Note sur 20
 * @returns {string} - Mention
 */
const calculateMention = (score) => {
  if (score >= 16) return "Très Bien";
  if (score >= 14) return "Bien";
  if (score >= 12) return "Assez Bien";
  if (score >= 10) return "Passable";
  return "Insuffisant";
};

/**
 * Calculer la note lettre
 * @param {number} score - Note sur 20
 * @returns {string} - Note lettre (A+, A, B, C, D, F)
 */
const calculateLetterGrade = (score) => {
  if (score >= 18) return "A+";
  if (score >= 16) return "A";
  if (score >= 14) return "B+";
  if (score >= 12) return "B";
  if (score >= 10) return "C";
  if (score >= 8) return "D";
  return "F";
};

/**
 * Calculer le GPA (Grade Point Average)
 * @param {number} score - Note sur 20
 * @returns {number} - GPA sur 4
 */
const calculateGradePoints = (score) => {
  if (score >= 16) return 4.0;
  if (score >= 14) return 3.7;
  if (score >= 12) return 3.0;
  if (score >= 10) return 2.0;
  if (score >= 8) return 1.0;
  return 0.0;
};

/**
 * Formater un nombre avec séparateurs de milliers
 * @param {number} num - Nombre à formater
 * @returns {string} - Nombre formaté
 */
const formatNumber = (num) => {
  return new Intl.NumberFormat("fr-FR").format(num);
};

/**
 * Générer un token aléatoire
 * @param {number} length - Longueur du token
 * @returns {string} - Token
 */
const generateRandomToken = (length = 32) => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < length; i++) {
    token += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return token;
};

/**
 * Sanitizer une chaîne de caractères
 * @param {string} str - Chaîne à nettoyer
 * @returns {string} - Chaîne nettoyée
 */
const sanitizeString = (str) => {
  if (!str) return "";
  return str.trim().replace(/[<>]/g, "");
};

/**
 * Pagination helper
 * @param {number} page - Numéro de page
 * @param {number} limit - Nombre d'éléments par page
 * @returns {Object} - Objet skip/take pour Prisma
 */
const getPagination = (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const take = Math.min(limit, 100); // Max 100 éléments
  return { skip, take };
};

module.exports = {
  generateStudentMatricule,
  generateTeacherEmployeeId,
  calculateAge,
  calculateMention,
  calculateLetterGrade,
  calculateGradePoints,
  formatNumber,
  generateRandomToken,
  sanitizeString,
  getPagination,
};
