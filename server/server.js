const express = require('express');
const cors = require('cors');
const path = require('path');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const imeiRoutes = require('./routes/imei');
const userRoutes = require('./routes/users');
const creditRoutes = require('./routes/credits');
const transactionRoutes = require('./routes/transactions');
const adminRoutes = require('./routes/admin');

// Import file-based database (instead of MongoDB)
const db = require('./config/dbFile');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5001;

// CORS Middleware - completely override and allow all origins for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-auth-token');
  res.header('Access-Control-Allow-Credentials', true);
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
});

// Remove the cors middleware since we're handling it manually
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/imei', imeiRoutes);
app.use('/api/users', userRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/admin', adminRoutes);

// Create uploads and resources directories
const uploadsDir = path.join(__dirname, 'uploads');
const resourcesDir = path.join(__dirname, 'resources/images');

// Ensure directories exist
const fs = require('fs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(resourcesDir)) {
  fs.mkdirSync(resourcesDir, { recursive: true });
}

// Static file serving
app.use('/uploads', express.static(uploadsDir));
app.use('/resources', express.static(path.join(__dirname, 'resources')));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/build', 'index.html'));
  });
}

// Starting message
console.log('Using file-based database');
console.log('Test users created: admin@test.com / admin123 and user@test.com / user123');

// Start server with port fallback in case of conflict
const startServer = (port) => {
  // Ensure port is an integer
  port = parseInt(port);
  if (isNaN(port) || port < 1024 || port > 65535) {
    port = 5001; // Default fallback port
  }

  const server = app.listen(port)
    .on('listening', () => {
      console.log(`Server running on port ${port}`);
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        const nextPort = port + 1;
        console.log(`Port ${port} is busy, trying port ${nextPort}...`);
        startServer(nextPort);
      } else {
        console.error('Server error:', err);
      }
    });
  return server;
};

startServer(PORT);
