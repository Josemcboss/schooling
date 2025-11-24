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

/**
 * @swagger
 * /api/tutors/search:
 *   get:
 *     summary: Buscar tutores disponibles
 *     description: Búsqueda pública de tutores con filtros (no requiere autenticación)
 *     tags: [Tutors]
 *     parameters:
 *       - in: query
 *         name: materias
 *         schema:
 *           type: string
 *         description: Filtrar por materias (separadas por coma)
 *       - in: query
 *         name: nivel
 *         schema:
 *           type: string
 *         description: Nivel académico
 *       - in: query
 *         name: idioma
 *         schema:
 *           type: string
 *         description: Idioma del tutor
 *       - in: query
 *         name: tarifa_min
 *         schema:
 *           type: number
 *         description: Tarifa mínima por hora
 *       - in: query
 *         name: tarifa_max
 *         schema:
 *           type: number
 *         description: Tarifa máxima por hora
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Lista de tutores disponibles
 */
// Public routes
router.get('/available', tutorListValidation, tutorController.search);
router.get('/search', tutorListValidation, tutorController.search);

// Protected tutor routes (must be before /:id to avoid matching /me as an id)
router.get('/me', authenticate, authorize('tutor'), tutorController.getMe);
router.get('/me/students', authenticate, authorize('tutor'), tutorController.getMyStudents);

/**
 * @swagger
 * /api/tutors/{id}:
 *   get:
 *     summary: Obtener perfil de tutor por ID
 *     description: Obtiene información detallada de un tutor (público)
 *     tags: [Tutors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del tutor
 *     responses:
 *       200:
 *         description: Perfil del tutor
 *       404:
 *         description: Tutor no encontrado
 */
router.get('/:id', ...uuidValidation('id'), tutorController.getById);

/**
 * @swagger
 * /api/tutors/profile:
 *   post:
 *     summary: Crear perfil de tutor
 *     description: Permite a un usuario con rol tutor crear su perfil
 *     tags: [Tutors]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - materias
 *               - tarifaPorHora
 *             properties:
 *               materias:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Materias que enseña
 *               tarifaPorHora:
 *                 type: number
 *                 minimum: 0
 *                 description: Tarifa por hora en USD
 *               biografia:
 *                 type: string
 *                 description: Biografía del tutor
 *               educacion:
 *                 type: string
 *                 description: Formación académica
 *               experiencia:
 *                 type: string
 *                 description: Experiencia profesional
 *     responses:
 *       201:
 *         description: Perfil creado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo tutores)
 */
router.post('/init-profile', authenticate, authorize('tutor'), tutorController.initProfile);
router.post('/profile', authenticate, authorize('tutor'), tutorProfileValidation, tutorController.createProfile);
router.put('/profile', authenticate, authorize('tutor'), tutorProfileValidation, tutorController.updateProfile);
/**
 * @swagger
 * /api/tutors/certificate:
 *   post:
 *     summary: Subir certificado de tutor
 *     description: Permite a un tutor subir un certificado o título
 *     tags: [Tutors]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               certificate:
 *                 type: string
 *                 format: binary
 *                 description: Archivo de certificado (PDF, JPG, PNG - máx 5MB)
 *     responses:
 *       200:
 *         description: Certificado subido exitosamente
 *       400:
 *         description: Archivo no válido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (solo tutores)
 */
router.post('/certificate', authenticate, authorize('tutor'), upload.single('certificate'), tutorController.uploadCertificate);

// Admin routes
router.get('/', authenticate, authorize('admin'), tutorListValidation, tutorController.listAll);
router.delete('/:id', authenticate, authorize('admin'), ...uuidValidation('id'), tutorController.deleteTutor);

module.exports = router;
