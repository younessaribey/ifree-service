const axios = require('axios');
const FormData = require('form-data');
const { getServiceById, getAllServices, getServiceCost } = require('../config/services');
const db = require('../config/dbFile');

// API Key from environment variable or fallback to direct value
const API_KEY = process.env.IFREE_API_KEY || 'SPU-N8X-COC-TGX-HYC-0VB-6KR-TNM';

/**
 * Check IMEI using iFreeiCloud API
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */

exports.checkImei = async (req, res) => {
  try {
    const { imei, serviceId } = req.body;
    const service = typeof serviceId === 'number' ? serviceId : Number(serviceId) || 0;
    const apiKey = 'SPU-N8X-COC-TGX-HYC-0VB-6KR-TNM';

    if (!imei) {
      return res.status(400).json({ success: false, error: 'IMEI is required' });
    }

    // Build multipart/form-data body
    const form = new FormData();
    form.append('service', service);
    form.append('imei', imei);
    form.append('key', apiKey);

    // Send request with correct headers
    const response = await axios.post('https://api.ifreeicloud.co.uk', form, {
      headers: form.getHeaders(),
      timeout: 60000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });

    // Return the full API response
    return res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get all available IMEI check services
 */
exports.getServices = async (req, res) => {
  try {
    // Get services from configuration
    const services = getAllServices().map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      price: service.creditCost
    }));
    
    return res.json({ success: true, services });
  } catch (error) {
    console.error('Get Services Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching services'
    });
  }
};

/**
 * Get recent IMEI checks for the current user
 */
exports.getRecentChecks = async (req, res) => {
  try {
    // Get user from file-based database
    const user = db.findUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Get the most recent 5 checks
    const userChecks = user.checkHistory || [];
    const recentChecks = userChecks
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
    
    return res.json({
      success: true,
      checks: recentChecks
    });
  } catch (error) {
    console.error('Get Recent Checks Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching recent checks'
    });
  }
};

/**
 * Get all IMEI checks for the current user
 */
exports.getAllChecks = async (req, res) => {
  try {
    // Get user from file-based database
    const user = db.findUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Sort by most recent first
    const userChecks = user.checkHistory || [];
    const checks = userChecks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return res.json({
      success: true,
      checks
    });
  } catch (error) {
    console.error('Get All Checks Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching all checks'
    });
  }
};

/**
 * Create test IMEI checks for demo purposes
 */
exports.createTestChecks = async (req, res) => {
  try {
    const user = db.findUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Check if user has admin role
    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    // Create test check for service 0
    const testCheck1 = {
      imei: '000000000000000',
      serviceId: 0,
      result: 'Clean - This is a test check',
      details: {
        model: 'iPhone Test Model',
        serialNumber: 'TESTSERIAL123',
        activationStatus: 'Clean',
        purchaseDate: '2023-01-01'
      },
      createdAt: new Date()
    };
    
    // Create test check for service 131
    const testCheck2 = {
      imei: '000000000000000',
      serviceId: 131,
      result: 'Clean - iCloud Lock Status Check',
      details: {
        model: 'iPhone 13 Pro',
        serialNumber: 'IC131TEST456',
        icloudStatus: 'Clean',
        lockStatus: 'Unlocked',
        activationStatus: 'Clean'
      },
      createdAt: new Date(Date.now() - 3600000) // 1 hour ago
    };
    
    // Add test checks to user's history
    db.addImeiCheck(user.id, testCheck1);
    db.addImeiCheck(user.id, testCheck2);
    
    return res.json({
      success: true,
      message: 'Test checks created successfully',
      checks: [testCheck1, testCheck2]
    });
  } catch (error) {
    console.error('Create Test Checks Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while creating test checks'
    });
  }
};
