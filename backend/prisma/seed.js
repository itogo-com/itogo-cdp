const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Début du seeding...");

  // Nettoyer la base de données
  await prisma.enrollment.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.document.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.establishment.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Base de données nettoyée");

  // Créer des établissements
  const establishment1 = await prisma.establishment.create({
    data: {
      code: "CD001",
      name: "College de Paris Superieur de lome",
      shortName: "CDP",
      type: "Université",
      category: "Privee",
      email: "contact@cdp.tg",
      phone: "+228 90 90 90 90",
      address: "1 Rue de l'Université",
      city: "Lomé",
      region: "Maritime",
      studentCapacity: 5000,
    },
  });

  const establishment2 = await prisma.establishment.create({
    data: {
      code: "UK001",
      name: "Université de Kara",
      shortName: "UK",
      type: "Université",
      category: "Public",
      email: "contact@uk.tg",
      phone: "+228 26 60 10 20",
      address: "BP 404",
      city: "Kara",
      region: "Kara",
      studentCapacity: 3000,
    },
  });

  console.log("✅ Établissements créés");

  // Créer un super admin
  const hashedPassword = await bcrypt.hash("Admin@123", 12);

  const adminUser = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@itogo.tg",
      password: hashedPassword,
      firstName: "Admin",
      lastName: "iTogo",
      roles: ["SUPER_ADMIN"],
      isActive: true,
      isEmailVerified: true,
    },
  });

  console.log("✅ Super admin créé (username: admin, password: Admin@123)");

  // Créer un enseignant
  const teacherUser = await prisma.user.create({
    data: {
      username: "prof.kouame",
      email: "kouame@itogo.tg",
      password: hashedPassword,
      firstName: "Kofi",
      lastName: "Kouamé",
      roles: ["TEACHER"],
      isActive: true,
      isEmailVerified: true,
      phoneNumber: "+228 90 12 34 56",
    },
  });

  const teacher = await prisma.teacher.create({
    data: {
      userId: teacherUser.id,
      establishmentId: establishment1.id,
      employeeId: "PROF-2026-000001",
      department: "Informatique",
      specialization: "Intelligence Artificielle",
      qualification: "Doctorat en Informatique",
      degree: "PhD",
      university: "Université de Paris",
      graduationYear: 2019,
      experienceYears: 7,
      employmentType: "Full-time",
    },
  });

  console.log("✅ Enseignant créé (username: prof.kouame, password: Admin@123)");

  // Créer des étudiants
  const studentUser1 = await prisma.user.create({
    data: {
      username: "etudiant.amavi",
      email: "amavi@itogo.tg",
      password: hashedPassword,
      firstName: "Amavi",
      lastName: "Mensah",
      roles: ["STUDENT"],
      isActive: true,
      isEmailVerified: true,
      phoneNumber: "+228 90 23 45 67",
    },
  });

  const student1 = await prisma.student.create({
    data: {
      userId: studentUser1.id,
      establishmentId: establishment1.id,
      matricule: "EST-2026-000001",
      currentLevel: "L3",
      major: "Informatique",
      currentYear: "2025-2026",
    },
  });

  console.log("✅ Étudiant créé (username: etudiant.amavi, password: Admin@123)");

  // Créer un cours
  const course = await prisma.course.create({
    data: {
      teacherId: teacher.id,
      establishmentId: establishment1.id,
      courseCode: "INF301",
      name: "Programmation Orientée Objet",
      description: "Introduction à la programmation orientée objet avec Java",
      credits: 3,
      hoursPerWeek: 4,
      totalHours: 60,
      academicYear: "2025-2026",
      semester: "FIRST_SEMESTER",
      level: "L3",
      department: "Informatique",
      category: "Obligatoire",
      maxStudents: 50,
      classroom: "A-301",
      dayOfWeek: "MONDAY",
      startTime: "08:00",
      endTime: "17:00",
    },
  });

  console.log("✅ Cours créé");

  // Inscrire l'étudiant au cours
  const enrollment = await prisma.enrollment.create({
    data: {
      studentId: student1.id,
      courseId: course.id,
      status: "ACTIVE",
    },
  });

  // Mettre à jour le compteur d'inscriptions du cours
  await prisma.course.update({
    where: { id: course.id },
    data: { currentEnrollmentCount: 1 },
  });

  console.log("✅ Inscription créée");

  console.log("\n🎉 Seeding terminé avec succès!\n");
  console.log("📋 Comptes créés:");
  console.log("   Super Admin: admin / Admin@123");
  console.log("   Enseignant: prof.kouame / Admin@123");
  console.log("   Étudiant: etudiant.amavi / Admin@123\n");
}

main()
  .catch((e) => {
    console.error("❌ Erreur lors du seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
