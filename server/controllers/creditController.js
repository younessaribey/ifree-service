const db = require('../config/dbFile');

/**
 * Add credits to user account
 */
exports.addCredits = async (req, res) => {
  try {
    const { amount, paymentId } = req.body;
    
    // Validate request
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid credit amount' });
    }
    
    // Get user from database
    const user = db.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Calculate credits based on amount (example pricing)
    let credits = 0;
    if (amount === 5) credits = 5;
    else if (amount === 10) credits = 12; // 2 bonus credits
    else if (amount === 20) credits = 25; // 5 bonus credits
    else if (amount === 50) credits = 65; // 15 bonus credits
    else credits = Math.floor(amount); // 1:1 for custom amounts
    
    // Create transaction record
    const transaction = {
      id: Date.now(),
      amount,
      credits,
      transactionId: paymentId || `TX-${Date.now()}`,
      status: 'completed',
      createdAt: new Date().toISOString()
    };
    
    // Update database
    const data = db.readDb();
    
    // Find user in database
    const userIndex = data.users.findIndex(u => u.id === user.id);
    if (userIndex >= 0) {
      // Initialize transactions array if it doesn't exist
      if (!data.users[userIndex].transactions) {
        data.users[userIndex].transactions = [];
      }
      
      // Add transaction to user's transactions
      data.users[userIndex].transactions.push(transaction);
      
      // Add credits to user account
      data.users[userIndex].credits += credits;
      
      // Add to global transactions list
      if (!data.transactions) {
        data.transactions = [];
      }
      transaction.userId = user.id;
      data.transactions.push(transaction);
      
      // Save changes
      db.writeDb(data);
      
      // Update user reference with new credits
      user.credits += credits;
    }
    
    return res.json({
      success: true,
      credits: user.credits,
      message: `${credits} credits added successfully`
    });
  } catch (error) {
    console.error('Add Credits Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while adding credits'
    });
  }
};

/**
 * Get credit packages
 */
exports.getCreditPackages = (req, res) => {
  try {
    // Credit packages with bonus credits
    const packages = [
      { id: 1, credits: 5, price: 5, bonus: 0 },
      { id: 2, credits: 12, price: 10, bonus: 2 },
      { id: 3, credits: 25, price: 20, bonus: 5 },
      { id: 4, credits: 65, price: 50, bonus: 15 }
    ];
    
    return res.json({
      success: true,
      packages
    });
  } catch (error) {
    console.error('Get Credit Packages Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching credit packages'
    });
  }
};

/**
 * Get user's transaction history
 */
exports.getTransactionHistory = (req, res) => {
  try {
    const user = db.findUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    return res.json({
      success: true,
      transactions: user.transactions
    });
  } catch (error) {
    console.error('Get Transaction History Error:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Server error while fetching transaction history'
    });
  }
};
