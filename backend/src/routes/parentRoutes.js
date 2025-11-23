const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const { authenticate, authorize } = require('../middleware/auth');
const { uuidValidation } = require('../middleware/validator');

router.use(authenticate);
router.use(authorize('parent'));

router.get('/children', parentController.getChildren);
router.get('/reports/:studentId', uuidValidation('studentId'), parentController.getChildReports);

module.exports = router;
