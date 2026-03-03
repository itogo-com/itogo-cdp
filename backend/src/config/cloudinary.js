const cloudinary = require('cloudinary').v2;
const logger = require('../utils/logger');

// Configuration Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Tester la connexion
const testCloudinaryConnection = async () => {
  try {
    await cloudinary.api.ping();
    logger.info('✅ Cloudinary connecté avec succès');
  } catch (error) {
    logger.warn('⚠️ Cloudinary non configuré (optionnel)');
  }
};

/**
 * Upload un fichier vers Cloudinary
 * @param {string} filePath - Chemin du fichier
 * @param {string} folder - Dossier dans Cloudinary
 * @returns {Promise<Object>} - Résultat de l'upload
 */
const uploadToCloudinary = async (filePath, folder = 'itogo-cdp') => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'auto',
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    logger.error('Erreur upload Cloudinary:', error);
    throw error;
  }
};

/**
 * Supprimer un fichier de Cloudinary
 * @param {string} publicId - ID public du fichier
 * @returns {Promise<Object>}
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    logger.error('Erreur suppression Cloudinary:', error);
    throw error;
  }
};

module.exports = {
  cloudinary,
  testCloudinaryConnection,
  uploadToCloudinary,
  deleteFromCloudinary,
};
