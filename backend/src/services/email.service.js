const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    // Configuration du transporteur
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true pour 465, false pour les autres ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  /**
   * Envoyer un email générique
   */
  async sendEmail(to, subject, html) {
    try {
      const mailOptions = {
        from: `"iTogo CDP" <${process.env.EMAIL_FROM}>`,
        to,
        subject,
        html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email envoyé: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error('Erreur envoi email:', error);
      throw error;
    }
  }

  /**
   * Envoyer un email de vérification
   */
  async sendVerificationEmail(email, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>iTogo CDP</h1>
          </div>
          <div class="content">
            <h2>Vérification de votre email</h2>
            <p>Bienvenue sur iTogo CDP !</p>
            <p>Pour activer votre compte, veuillez cliquer sur le bouton ci-dessous :</p>
            <a href="${verificationUrl}" class="button">Vérifier mon email</a>
            <p>Ou copiez ce lien dans votre navigateur :</p>
            <p style="word-break: break-all;">${verificationUrl}</p>
            <p>Ce lien expirera dans 24 heures.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 iTogo CDP. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Vérification de votre email - iTogo CDP', html);
  }

  /**
   * Envoyer un email de réinitialisation de mot de passe
   */
  async sendPasswordResetEmail(email, token) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .warning { background: #FEF3C7; padding: 10px; border-left: 4px solid #F59E0B; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>iTogo CDP</h1>
          </div>
          <div class="content">
            <h2>Réinitialisation de mot de passe</h2>
            <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
            <p>Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
            <a href="${resetUrl}" class="button">Réinitialiser mon mot de passe</a>
            <p>Ou copiez ce lien dans votre navigateur :</p>
            <p style="word-break: break-all;">${resetUrl}</p>
            <div class="warning">
              <strong>⚠️ Attention :</strong> Ce lien expirera dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
            </div>
          </div>
          <div class="footer">
            <p>&copy; 2026 iTogo CDP. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, 'Réinitialisation de mot de passe - iTogo CDP', html);
  }

  /**
   * Envoyer une notification de nouvelle note
   */
  async sendGradeNotification(email, courseName, grade) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .grade-box { background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .grade-score { font-size: 48px; font-weight: bold; color: #4F46E5; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Nouvelle Note Disponible</h1>
          </div>
          <div class="content">
            <h2>Cours : ${courseName}</h2>
            <div class="grade-box">
              <p style="margin: 0; color: #666;">Votre note :</p>
              <div class="grade-score">${grade}/20</div>
            </div>
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/grades" style="display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px;">Voir mes notes</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2026 iTogo CDP. Tous droits réservés.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, `Nouvelle note - ${courseName}`, html);
  }
}

module.exports = new EmailService();

