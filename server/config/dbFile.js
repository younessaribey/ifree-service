const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Database file path
const DB_FILE = path.join(__dirname, '../data/db.json');

// Ensure the data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database with default structure
const initDb = () => {
  const defaultStructure = {
    users: [],
    imeiChecks: [],
    transactions: []
  };
  
  // Create the database file if it doesn't exist
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultStructure, null, 2));
    
    // Create admin user
    createAdminUser();
  }
  
  return defaultStructure;
};

// Create admin user for testing
const createAdminUser = async () => {
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const userPassword = await bcrypt.hash('user123', salt);
  
  const admin = {
    id: 1,
    name: 'Admin User',
    email: 'admin@test.com',
    password: adminPassword,
    role: 'admin',
    credits: 100,
    checkHistory: [],
    transactions: [],
    createdAt: new Date().toISOString()
  };
  
  const user = {
    id: 2,
    name: 'Test User',
    email: 'user@test.com',
    password: userPassword,
    role: 'user',
    credits: 50,
    checkHistory: [],
    transactions: [],
    createdAt: new Date().toISOString()
  };
  
  const db = readDb();
  db.users.push(admin, user);
  writeDb(db);
  
  console.log('Created admin and test users');
};

// Read database
const readDb = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return initDb();
    }
    
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return initDb();
  }
};

// Write to database
const writeDb = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing to database:', error);
    return false;
  }
};

// Database operations
const db = {
  // User operations
  findUserById: (id) => {
    const data = readDb();
    return data.users.find(user => user.id === id);
  },
  
  findUserByEmail: (email) => {
    const data = readDb();
    return data.users.find(user => user.email === email);
  },
  
  createUser: (userData) => {
    const data = readDb();
    const newId = data.users.length > 0 ? Math.max(...data.users.map(u => u.id)) + 1 : 1;
    
    const newUser = {
      id: newId,
      ...userData,
      checkHistory: [],
      transactions: [],
      createdAt: new Date().toISOString()
    };
    
    data.users.push(newUser);
    writeDb(data);
    
    // Don't return the password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },
  
  updateUser: (id, updates) => {
    const data = readDb();
    const userIndex = data.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) return null;
    
    data.users[userIndex] = { ...data.users[userIndex], ...updates };
    writeDb(data);
    
    // Don't return the password
    const { password, ...userWithoutPassword } = data.users[userIndex];
    return userWithoutPassword;
  },
  
  // IMEI check operations
  addImeiCheck: (userId, checkData) => {
    const data = readDb();
    const userIndex = data.users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) return null;
    
    // Add check to user's history
    if (!data.users[userIndex].checkHistory) {
      data.users[userIndex].checkHistory = [];
    }
    
    data.users[userIndex].checkHistory.push({
      id: Date.now(),
      ...checkData,
      createdAt: new Date().toISOString()
    });
    
    // Add to global checks
    data.imeiChecks.push({
      id: Date.now(),
      userId,
      ...checkData,
      createdAt: new Date().toISOString()
    });
    
    writeDb(data);
    
    return data.users[userIndex].checkHistory[data.users[userIndex].checkHistory.length - 1];
  },
  
  getUserChecks: (userId) => {
    const data = readDb();
    const user = data.users.find(user => user.id === userId);
    
    if (!user) return [];
    
    return user.checkHistory || [];
  },
  
  // Transaction operations
  addTransaction: (userId, transactionData) => {
    const data = readDb();
    const userIndex = data.users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) return null;
    
    // Add transaction to user
    if (!data.users[userIndex].transactions) {
      data.users[userIndex].transactions = [];
    }
    
    const newTransaction = {
      id: Date.now(),
      ...transactionData,
      createdAt: new Date().toISOString()
    };
    
    data.users[userIndex].transactions.push(newTransaction);
    
    // Add to global transactions
    data.transactions.push({
      id: Date.now(),
      userId,
      ...transactionData,
      createdAt: new Date().toISOString()
    });
    
    writeDb(data);
    
    return newTransaction;
  }
};

// Initialize database
initDb();

module.exports = db;
