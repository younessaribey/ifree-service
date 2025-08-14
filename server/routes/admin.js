const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminController = require('../controllers/adminController');

/**
 * @route   GET /api/admin/stats
 * @desc    Get admin dashboard statistics
 * @access  Private/Admin
 */
router.get('/stats', auth, adminController.getStats);

/**
 * @route   GET /api/admin/settings
 * @desc    Get admin settings
 * @access  Private/Admin
 */
router.get('/settings', auth, adminController.getSettings);

/**
 * @route   POST /api/admin/settings
 * @desc    Update admin settings
 * @access  Private/Admin
 */
router.post('/settings', auth, adminController.updateSettings);

/**
 * @route   POST /api/admin/backup
 * @desc    Create database backup
 * @access  Private/Admin
 */
router.post('/backup', auth, adminController.createBackup);

/**
 * @route   POST /api/admin/restore
 * @desc    Restore database from backup
 * @access  Private/Admin
 */
router.post('/restore', auth, adminController.restoreBackup);

module.exports = router;
