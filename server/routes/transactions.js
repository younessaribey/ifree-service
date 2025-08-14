const express = require('express');
const router = express.Router();
const db = require('../config/dbFile');
const auth = require('../middleware/auth');

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions (admin only)
 * @access  Private/Admin
 */
router.get('/', auth, (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get all transactions
    const data = db.readDb();
    
    res.json({ success: true, transactions: data.transactions });
  } catch (error) {
    console.error('Get Transactions Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @route   GET /api/transactions/user/:userId
 * @desc    Get transactions for a specific user (admin or own transactions)
 * @access  Private
 */
router.get('/user/:userId', auth, (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    // Check authorization (admin or own transactions)
    const user = db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    if (user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    
    // Get transactions for user
    const data = db.readDb();
    const transactions = data.transactions.filter(t => t.userId === userId);
    
    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Get User Transactions Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @route   POST /api/transactions/admin
 * @desc    Add/remove credits for a user (admin only)
 * @access  Private/Admin
 */
router.post('/admin', auth, (req, res) => {
  try {
    // Check if user is admin
    const admin = db.findUserById(req.user.id);
    if (!admin || admin.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    const { userId, amount, note } = req.body;
    if (!userId || amount === undefined) {
      return res.status(400).json({ success: false, error: 'User ID and amount are required' });
    }
    
    // Find user
    const user = db.findUserById(parseInt(userId));
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Make sure we don't go negative on credits
    if (user.credits + amount < 0) {
      return res.status(400).json({ success: false, error: 'User does not have enough credits' });
    }
    
    // Calculate new credits amount
    const newCredits = user.credits + parseInt(amount);
    
    // Create transaction record
    const transaction = {
      id: Date.now(),
      userId: user.id,
      amount: parseInt(amount),
      credits: newCredits,
      transactionId: `TX-${Date.now()}`,
      status: 'completed',
      note: note || (amount > 0 ? 'Admin added credits' : 'Admin removed credits'),
      createdAt: new Date().toISOString()
    };
    
    // Update database
    const data = db.readDb();
    
    // Add transaction to database
    data.transactions.push(transaction);
    
    // Add transaction to user's transaction history
    const userIndex = data.users.findIndex(u => u.id === user.id);
    if (userIndex >= 0) {
      if (!data.users[userIndex].transactions) {
        data.users[userIndex].transactions = [];
      }
      data.users[userIndex].transactions.push(transaction);
      data.users[userIndex].credits = newCredits;
    }
    
    // Write updated data
    db.writeDb(data);
    
    res.json({ success: true, transaction, user: { ...user, credits: newCredits } });
  } catch (error) {
    console.error('Admin Transaction Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @route   GET /api/transactions/me
 * @desc    Get current user's transactions
 * @access  Private
 */
router.get('/me', auth, (req, res) => {
  try {
    // Get user
    const user = db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Get transactions
    const data = db.readDb();
    const transactions = data.transactions.filter(t => t.userId === user.id);
    
    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Get My Transactions Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;
