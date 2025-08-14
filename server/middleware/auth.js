const jwt = require('jsonwebtoken');

// JWT Secret from env or fallback
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-123';

/**
 * Authentication middleware
 * Verifies JWT token and adds user data to request
 */
module.exports = function(req, res, next) {
  console.log('Auth middleware running...');
  
  // Get token from header
  const token = req.header('x-auth-token');
  console.log('Token received:', token ? 'Yes' : 'No');
  
  // Check if no token
  if (!token) {
    console.log('No token provided, authorization denied');
    return res.status(401).json({ success: false, error: 'No token, authorization denied' });
  }
  
  // Verify token
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token verified successfully for user ID:', decoded.user.id);
    
    // Add user to request
    req.user = decoded.user;
    next();
  } catch (err) {
    console.error('Token verification failed:', err.message);
    res.status(401).json({ success: false, error: 'Token is not valid' });
  }
};
