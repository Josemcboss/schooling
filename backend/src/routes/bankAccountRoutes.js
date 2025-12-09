const express = require('express');
const router = express.Router();
const bankAccountController = require('../controllers/bankAccountController');
const { authenticate } = require('../middleware/auth');
const { isTutor } = require('../middleware/roleGuard');

/**
 * @route   POST /api/bank-accounts
 * @desc    Create a new bank account (tutors only)
 * @access  Private/Tutor
 */
router.post('/', authenticate, isTutor, bankAccountController.createBankAccount);

/**
 * @route   GET /api/bank-accounts
 * @desc    Get all bank accounts for current tutor
 * @access  Private/Tutor
 */
router.get('/', authenticate, isTutor, bankAccountController.getBankAccounts);

/**
 * @route   GET /api/bank-accounts/primary
 * @desc    Get primary bank account
 * @access  Private/Tutor
 */
router.get('/primary', authenticate, isTutor, bankAccountController.getPrimaryBankAccount);

/**
 * @route   PUT /api/bank-accounts/:id/primary
 * @desc    Set bank account as primary
 * @access  Private/Tutor
 */
router.put('/:id/primary', authenticate, isTutor, bankAccountController.setPrimaryBankAccount);

/**
 * @route   DELETE /api/bank-accounts/:id
 * @desc    Delete/deactivate bank account
 * @access  Private/Tutor
 */
router.delete('/:id', authenticate, isTutor, bankAccountController.deleteBankAccount);

module.exports = router;
