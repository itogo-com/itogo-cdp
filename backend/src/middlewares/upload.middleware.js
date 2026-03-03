const multer = require('multer');
const path = require('path');
const ApiError = require('../utils/ApiError');
const { UPLOAD } = require('../config/constants');

// Configuration du stockage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// Filtre pour les types de fichiers
const fileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new ApiError(
          400,
          `Type de fichier non autorisé. Types acceptés: ${allowedTypes.join(', ')}`
        ),
        false
      );
    }
  };
};

// Upload d'image
const uploadImage = multer({
  storage,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE,
  },
  fileFilter: fileFilter(UPLOAD.ALLOWED_IMAGE_TYPES),
});

// Upload de document
const uploadDocument = multer({
  storage,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE,
  },
  fileFilter: fileFilter(UPLOAD.ALLOWED_DOCUMENT_TYPES),
});

// Upload générique
const uploadFile = multer({
  storage,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE,
  },
});

module.exports = {
  uploadImage,
  uploadDocument,
  uploadFile,
};
