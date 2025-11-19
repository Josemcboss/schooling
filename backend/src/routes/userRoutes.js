const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  userIdValidation,
  paginationValidation,
  searchValidation,
  updateProfileValidation
} = require('../middleware/validator');

// Rutas públicas
router.get(
  '/tutors',
  [...paginationValidation, ...searchValidation],
  userController.getTutors
);

// Rutas protegidas - Usuario autenticado
router.put(
  '/me',
  authenticate,
  [...updateProfileValidation],
  userController.updateMe
);

// Rutas protegidas - Admin
router.get(
  '/',
  authenticate,
  authorize('admin'),
  [...paginationValidation, ...searchValidation],
  userController.getAllUsers
);

router.get(
  '/stats',
  authenticate,
  authorize('admin'),
  userController.getStats
);

router.get(
  '/:id',
  authenticate,
  userIdValidation,
  userController.getUserById
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  [...userIdValidation, ...updateProfileValidation],
  userController.updateUser
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  userIdValidation,
  userController.deleteUser
);

module.exports = router;
