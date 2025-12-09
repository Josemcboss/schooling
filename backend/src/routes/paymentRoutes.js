const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createPaymentValidation,
  refundPaymentValidation,
  paginationValidation,
  uuidValidation
} = require('../middleware/validator');

// Webhook endpoint (no auth, Stripe signature verification)
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

// Protected routes
router.post('/create-intent', authenticate, paymentController.createPaymentIntent);
router.post('/setup-intent', authenticate, paymentController.createSetupIntent);
router.post('/withdrawals', authenticate, paymentController.createWithdrawal);

router.get('/pending-sessions', authenticate, paymentController.getPendingPaymentSessions);
router.get('/tutor-earnings', authenticate, paymentController.getTutorEarnings);
router.get('/withdrawals', authenticate, paymentController.getWithdrawalHistory);
router.get('/', authenticate, paginationValidation, paymentController.listPayments);
router.get('/stats', authenticate, paymentController.getPaymentStats);
router.get('/methods', authenticate, paymentController.listPaymentMethods);
router.get('/:id', authenticate, ...uuidValidation('id'), paymentController.getById);

router.put('/session/:sessionId', authenticate, paymentController.updateSessionPayment);
router.post('/:id/simulate-success', authenticate, paymentController.simulatePaymentSuccess); // DEV ONLY
router.post('/:id/refund', authenticate, refundPaymentValidation, paymentController.refundPayment);
router.delete('/methods/:id', authenticate, paymentController.removePaymentMethod);
router.delete('/:id', authenticate, ...uuidValidation('id'), paymentController.deletePayment);

module.exports = router;

