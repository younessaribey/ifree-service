const express = require('express');
const router = express.Router();
const { checkImei, getServices, getRecentChecks, getAllChecks, createTestChecks } = require('../controllers/imeiController');
const auth = require('../middleware/auth');

// @route   POST /api/imei/check
// @desc    Check an IMEI number
// @access  Private
router.post('/check', auth, checkImei);

// @route   GET /api/imei/services
// @desc    Get all available IMEI check services
// @access  Public
router.get('/services', getServices);

// @route   GET /api/imei/recent
// @desc    Get user's recent IMEI checks
// @access  Private
router.get('/recent', auth, getRecentChecks);

// @route   GET /api/imei/history
// @desc    Get user's complete IMEI check history
// @access  Private
router.get('/history', auth, getAllChecks);

// @route   POST /api/imei/create-test-checks
// @desc    Create test IMEI checks for demo purposes (admin only)
// @access  Private/Admin
router.post('/create-test-checks', auth, createTestChecks);

module.exports = router;
