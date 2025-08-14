const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Create MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ifree-check';

// Import User model (but define it here if connection doesn't work)
let User;
try {
  User = require('../models/User');
} catch (error) {
  console.log('Model import failed, defining schema locally');
  // Define User schema locally if import fails
  const userSchema = new mongoose.Schema({
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    credits: {
      type: Number,
      default: 0
    },
    checkHistory: [{
      imei: String,
      serviceId: Number,
      result: String,
      details: Object,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],
    transactions: [{
      amount: Number,
      credits: Number,
      transactionId: String,
      status: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  });

  // Hash password before saving
  userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
      return next();
    }
    
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (error) {
      next(error);
    }
  });

  User = mongoose.model('User', userSchema);
}

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    try {
      // Check if admin user already exists
      const existingAdmin = await User.findOne({ email: 'admin@test.com' });
      
      if (existingAdmin) {
        console.log('Admin user already exists');
        // Add 100 credits to admin user
        existingAdmin.credits = 100;
        await existingAdmin.save();
        console.log('Added 100 credits to admin user');
      } else {
        // Create admin user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        
        const adminUser = new User({
          name: 'Admin User',
          email: 'admin@test.com',
          password: hashedPassword,
          role: 'admin',
          credits: 100
        });
        
        await adminUser.save();
        console.log('Admin user created successfully');
      }
      
      // Create regular test user
      const existingUser = await User.findOne({ email: 'user@test.com' });
      
      if (existingUser) {
        console.log('Test user already exists');
        // Add 50 credits to test user
        existingUser.credits = 50;
        await existingUser.save();
        console.log('Added 50 credits to test user');
      } else {
        // Create test user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('user123', salt);
        
        const testUser = new User({
          name: 'Test User',
          email: 'user@test.com',
          password: hashedPassword,
          role: 'user',
          credits: 50
        });
        
        await testUser.save();
        console.log('Test user created successfully');
      }
      
      // Exit process
      mongoose.connection.close();
      console.log('Database connection closed');
      process.exit(0);
    } catch (error) {
      console.error('Error creating users:', error);
      mongoose.connection.close();
      process.exit(1);
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
