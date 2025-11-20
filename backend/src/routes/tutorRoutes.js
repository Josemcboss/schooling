const express = require('express');
const router = express.Router();
const tutorController = require('../controllers/tutorController');
const { authenticate, authorize } = require('../middleware/auth');
const { tutorListValidation, tutorProfileValidation, uuidValidation } = require('../middleware/validator');
const multer = require('multer');
const path = require('path');

// Configurar multer para certificados (guarda en uploads/certificates)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads/certificates'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images and PDFs only
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Solo se permiten archivos JPEG, PNG o PDF'));
};

const upload = multer({ 
  storage, 
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter
});

// Public routes
router.get('/available', tutorListValidation, tutorController.search);
router.get('/search', tutorListValidation, tutorController.search);

// Protected tutor routes (must be before /:id to avoid matching /me as an id)
router.get('/me', authenticate, authorize('tutor'), tutorController.getMe);

// Public route with param (must be after /me)
router.get('/:id', ...uuidValidation('id'), tutorController.getById);
router.post('/init-profile', authenticate, authorize('tutor'), tutorController.initProfile);
router.post('/profile', authenticate, authorize('tutor'), tutorProfileValidation, tutorController.createProfile);
router.put('/profile', authenticate, authorize('tutor'), tutorProfileValidation, tutorController.updateProfile);
router.post('/certificate', authenticate, authorize('tutor'), upload.single('certificate'), tutorController.uploadCertificate);

// Admin routes
router.get('/', authenticate, authorize('admin'), tutorListValidation, tutorController.listAll);
router.delete('/:id', authenticate, authorize('admin'), ...uuidValidation('id'), tutorController.deleteTutor);

module.exports = router;
