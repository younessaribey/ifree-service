const express = require('express');
const router = express.Router();
const { addCredits, getCreditPackages, getTransactionHistory } = require('../controllers/creditController');
const auth = require('../middleware/auth');

// @route   POST /api/credits/add
// @desc    Add credits to user account
// @access  Private
router.post('/add', auth, addCredits);

// @route   GET /api/credits/packages
// @desc    Get available credit packages
// @access  Public
router.get('/packages', getCreditPackages);

// @route   GET /api/credits/transactions
// @desc    Get user's transaction history
// @access  Private
router.get('/transactions', auth, getTransactionHistory);

module.exports = router;
