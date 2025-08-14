const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/dbFile');
const auth = require('../middleware/auth');

// @route   GET /api/users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/', auth, (req, res) => {
  try {
    // Check if user is admin
    const requestingUser = db.findUserById(req.user.id);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get all users from database
    const data = db.readDb();
    const users = data.users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    
    res.json({ success: true, users });
  } catch (error) {
    console.error('Get Users Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private/Admin
router.get('/:id', auth, (req, res) => {
  try {
    // Check if user is admin or requesting their own profile
    const requestingUser = db.findUserById(req.user.id);
    if (!requestingUser || (requestingUser.role !== 'admin' && req.user.id !== parseInt(req.params.id))) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    
    // Get user from database
    const user = db.findUserById(parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Don't return the password
    const { password, ...userWithoutPassword } = user;
    
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Get User Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    
    // Get user from database
    const user = db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Update user data
    const updates = { name: name || user.name };
    
    // Change password if provided
    if (currentPassword && newPassword) {
      // Verify current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, error: 'Current password is incorrect' });
      }
      
      // Hash new password
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(newPassword, salt);
    }
    
    // Update user in database
    const updatedUser = db.updateUser(user.id, updates);
    
    // Don't return the password
    const { password, ...userWithoutPassword } = updatedUser;
    
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Update Profile Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user by ID (admin only)
// @access  Private/Admin
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    const requestingUser = db.findUserById(req.user.id);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    const userId = parseInt(req.params.id);
    const { name, email, credits, password } = req.body;
    
    // Get user from database
    const user = db.findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Update user data
    const updates = {
      name: name || user.name,
      credits: credits !== undefined ? credits : user.credits
    };
    
    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(password, salt);
    }
    
    // Update user in database
    const updatedUser = db.updateUser(userId, updates);
    
    // Don't return the password
    const { password: pwd, ...userWithoutPassword } = updatedUser;
    
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Update User Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   POST /api/users
// @desc    Create a new user (admin only)
// @access  Private/Admin
router.post('/', auth, async (req, res) => {
  try {
    // Check if user is admin
    const requestingUser = db.findUserById(req.user.id);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    const { name, email, password, role, credits } = req.body;
    
    // Check if email is already in use
    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already in use' });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create new user
    const newUser = db.createUser({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
      credits: credits || 0,
      createdAt: new Date().toISOString()
    });
    
    // Don't return the password
    const { password: pwd, ...userWithoutPassword } = newUser;
    
    res.status(201).json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Create User Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user (admin only)
// @access  Private/Admin
router.delete('/:id', auth, (req, res) => {
  try {
    // Check if user is admin
    const requestingUser = db.findUserById(req.user.id);
    if (!requestingUser || requestingUser.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    const userId = parseInt(req.params.id);
    
    // Get all data
    const data = db.readDb();
    
    // Find user index
    const userIndex = data.users.findIndex(user => user.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Don't allow deleting the last admin
    const user = data.users[userIndex];
    if (user.role === 'admin') {
      const adminCount = data.users.filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, error: 'Cannot delete the last admin user' });
      }
    }
    
    // Remove user
    data.users.splice(userIndex, 1);
    
    // Remove user's checks and transactions
    data.imeiChecks = data.imeiChecks.filter(check => check.userId !== userId);
    data.transactions = data.transactions.filter(transaction => transaction.userId !== userId);
    
    // Save updated data
    db.writeDb(data);
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete User Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
