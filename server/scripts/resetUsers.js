const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Database file path
const DB_FILE = path.join(__dirname, '../data/db.json');

async function resetUsers() {
  try {
    // Check if database file exists
    if (!fs.existsSync(DB_FILE)) {
      console.error('Database file does not exist!');
      return;
    }

    // Read current database
    const data = fs.readFileSync(DB_FILE, 'utf8');
    const db = JSON.parse(data);

    // Create new password hashes
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    // Update admin user if exists
    const adminIndex = db.users.findIndex(user => user.email === 'admin@test.com');
    if (adminIndex !== -1) {
      db.users[adminIndex].password = adminPassword;
      console.log('Admin user password reset');
    }

    // Update regular user if exists
    const userIndex = db.users.findIndex(user => user.email === 'user@test.com');
    if (userIndex !== -1) {
      db.users[userIndex].password = userPassword;
      console.log('Test user password reset');
    }

    // Write back to database
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    console.log('User passwords have been reset successfully!');
  } catch (error) {
    console.error('Error resetting users:', error);
  }
}

// Run the function
resetUsers();
