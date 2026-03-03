const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const { Strategy: LocalStrategy } = require('passport-local');
const bcrypt = require('bcryptjs');
const { prisma } = require('./database');
const logger = require('../utils/logger');
const { isTokenBlacklisted, isUserLoggedOut } = require('../services/tokenBlacklist.service');

// ==================== STRATÉGIE LOCAL (Login) ====================
const localStrategy = new LocalStrategy(
  {
    usernameField: 'username', // ou 'email'
    passwordField: 'password',
  },
  async (username, password, done) => {
    try {
      // Chercher l'utilisateur par username ou email
      const user = await prisma.user.findFirst({
        where: {
          OR: [{ username }, { email: username }],
          isDeleted: false,
        },
      });

      // Utilisateur non trouvé
      if (!user) {
        return done(null, false, { message: 'Identifiants incorrects' });
      }

      // Vérifier si le compte est actif
      if (!user.isActive) {
        return done(null, false, { message: 'Compte désactivé' });
      }

      // Vérifier si le compte est verrouillé
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        return done(null, false, {
          message: 'Compte verrouillé. Réessayez plus tard.',
        });
      }

      // Vérifier le mot de passe
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        // Incrémenter les tentatives de connexion
        const loginAttempts = user.loginAttempts + 1;
        const updateData = {
          loginAttempts,
        };

        // Verrouiller le compte après 5 tentatives
        if (loginAttempts >= 5) {
          updateData.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        }

        await prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });

        return done(null, false, { message: 'Identifiants incorrects' });
      }

      // Réinitialiser les tentatives et mettre à jour lastLogin
      await prisma.user.update({
        where: { id: user.id },
        data: {
          loginAttempts: 0,
          lockedUntil: null,
          lastLogin: new Date(),
        },
      });

      // Ne pas retourner le mot de passe
      const { password: _, ...userWithoutPassword } = user;

      return done(null, userWithoutPassword);
    } catch (error) {
      logger.error('Erreur stratégie locale:', error);
      return done(error);
    }
  }
);

// ==================== STRATÉGIE JWT (Protéger les routes) ====================
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

const jwtStrategy = new JwtStrategy(jwtOptions, async (payload, done) => {
  try {
    // Vérifier si le token est dans la liste noire
    const isBlacklisted = await isTokenBlacklisted(payload.raw);
    if (isBlacklisted) {
      logger.warn(`Token révoqué pour l'utilisateur ${payload.id}`);
      return done(null, false, { message: 'Token révoqué' });
    }

    // Vérifier si l'utilisateur est globalement déconnecté
    const userLoggedOut = await isUserLoggedOut(payload.id);
    if (userLoggedOut) {
      logger.warn(`Utilisateur ${payload.id} globalement déconnecté`);
      return done(null, false, { message: 'Utilisateur déconnecté' });
    }

    // Chercher l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: {
        student: true,
        teacher: true,
      },
    });

    if (!user || user.isDeleted || !user.isActive) {
      return done(null, false);
    }

    // Ne pas retourner le mot de passe
    const { password: _, ...userWithoutPassword } = user;

    return done(null, userWithoutPassword);
  } catch (error) {
    logger.error('Erreur stratégie JWT:', error);
    return done(error, false);
  }
});

// Utiliser les stratégies
passport.use('local', localStrategy);
passport.use('jwt', jwtStrategy);

module.exports = passport;
