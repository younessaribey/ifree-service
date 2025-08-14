const db = require('../config/dbFile');

/**
 * @desc    Get admin dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
exports.getStats = (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get database data
    const data = db.readDb();
    
    // Calculate statistics
    const stats = {
      totalUsers: data.users.length,
      totalCredits: data.users.reduce((sum, user) => sum + user.credits, 0),
      totalChecks: data.imeiChecks ? data.imeiChecks.length : 0,
      totalTransactions: data.transactions ? data.transactions.length : 0,
      recentChecks: data.imeiChecks ? data.imeiChecks.slice(-5).reverse() : [],
      recentTransactions: data.transactions ? data.transactions.slice(-5).reverse() : []
    };
    
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Get Admin Stats Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

/**
 * @desc    Get admin settings
 * @route   GET /api/admin/settings
 * @access  Private/Admin
 */
exports.getSettings = (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get database data
    const data = db.readDb();
    
    // Get settings (create if doesn't exist)
    if (!data.settings) {
      data.settings = {
        siteName: 'iFreeiCloud Service',
        defaultCredits: 10,
        minCheckCredits: 1,
        allowRegistration: true,
        maintenanceMode: false,
        backupEnabled: true,
        backupFrequency: 'daily',
        emailNotifications: true,
        backupStatus: {
          lastBackup: null,
          backupSize: null,
          backupCount: 0
        }
      };
      db.writeDb(data);
    }
    
    res.json({ success: true, settings: data.settings });
  } catch (error) {
    console.error('Get Admin Settings Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

/**
 * @desc    Update admin settings
 * @route   POST /api/admin/settings
 * @access  Private/Admin
 */
exports.updateSettings = (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get settings from request
    const {
      siteName,
      defaultCredits,
      minCheckCredits,
      allowRegistration,
      maintenanceMode,
      backupEnabled,
      backupFrequency,
      emailNotifications
    } = req.body;
    
    // Get database data
    const data = db.readDb();
    
    // Initialize settings if doesn't exist
    if (!data.settings) {
      data.settings = {};
    }
    
    // Update settings
    data.settings = {
      ...data.settings,
      siteName: siteName || data.settings.siteName || 'iFreeiCloud Service',
      defaultCredits: defaultCredits !== undefined ? parseInt(defaultCredits) : (data.settings.defaultCredits || 10),
      minCheckCredits: minCheckCredits !== undefined ? parseInt(minCheckCredits) : (data.settings.minCheckCredits || 1),
      allowRegistration: allowRegistration !== undefined ? allowRegistration : (data.settings.allowRegistration !== undefined ? data.settings.allowRegistration : true),
      maintenanceMode: maintenanceMode !== undefined ? maintenanceMode : (data.settings.maintenanceMode || false),
      backupEnabled: backupEnabled !== undefined ? backupEnabled : (data.settings.backupEnabled !== undefined ? data.settings.backupEnabled : true),
      backupFrequency: backupFrequency || data.settings.backupFrequency || 'daily',
      emailNotifications: emailNotifications !== undefined ? emailNotifications : (data.settings.emailNotifications !== undefined ? data.settings.emailNotifications : true),
      // Preserve backup status
      backupStatus: data.settings.backupStatus || {
        lastBackup: null,
        backupSize: null,
        backupCount: 0
      }
    };
    
    // Save updated settings
    db.writeDb(data);
    
    res.json({ success: true, settings: data.settings });
  } catch (error) {
    console.error('Update Admin Settings Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

/**
 * @desc    Create database backup
 * @route   POST /api/admin/backup
 * @access  Private/Admin
 */
exports.createBackup = (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    // Get database data
    const data = db.readDb();
    
    // Create backup directory if it doesn't exist
    const fs = require('fs');
    const path = require('path');
    const backupsDir = path.join(__dirname, '../data/backups');
    
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }
    
    // Generate backup filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `backup-${timestamp}.json`;
    const backupPath = path.join(backupsDir, backupFilename);
    
    // Write backup file
    fs.writeFileSync(backupPath, JSON.stringify(data, null, 2));
    
    // Get backup file size
    const stats = fs.statSync(backupPath);
    const fileSizeInBytes = stats.size;
    const fileSizeInKB = fileSizeInBytes / 1024;
    const fileSizeInMB = fileSizeInKB / 1024;
    
    // Get all backup files
    const backupFiles = fs.readdirSync(backupsDir).filter(file => file.endsWith('.json'));
    
    // Update backup status
    if (!data.settings) {
      data.settings = {};
    }
    
    if (!data.settings.backupStatus) {
      data.settings.backupStatus = {};
    }
    
    data.settings.backupStatus = {
      lastBackup: new Date().toISOString(),
      backupSize: fileSizeInMB < 1 ? `${fileSizeInKB.toFixed(2)} KB` : `${fileSizeInMB.toFixed(2)} MB`,
      backupCount: backupFiles.length
    };
    
    // Save updated settings
    db.writeDb(data);
    
    res.json({ 
      success: true, 
      message: 'Backup created successfully',
      backupStatus: data.settings.backupStatus
    });
  } catch (error) {
    console.error('Create Backup Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

/**
 * @desc    Restore database from backup
 * @route   POST /api/admin/restore
 * @access  Private/Admin
 */
exports.restoreBackup = (req, res) => {
  try {
    // Check if user is admin
    const user = db.findUserById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized as admin' });
    }
    
    const fs = require('fs');
    const path = require('path');
    const backupsDir = path.join(__dirname, '../data/backups');
    
    if (!fs.existsSync(backupsDir)) {
      return res.status(404).json({ success: false, error: 'No backups found' });
    }
    
    // Get all backup files sorted by date (newest first)
    const backupFiles = fs.readdirSync(backupsDir)
      .filter(file => file.endsWith('.json'))
      .sort()
      .reverse();
    
    if (backupFiles.length === 0) {
      return res.status(404).json({ success: false, error: 'No backups found' });
    }
    
    // Get the latest backup file
    const latestBackup = backupFiles[0];
    const backupPath = path.join(backupsDir, latestBackup);
    
    // Read backup file
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    
    // Write backup data to database file
    db.writeDb(backupData);
    
    res.json({ 
      success: true, 
      message: 'Database restored successfully',
      backup: latestBackup
    });
  } catch (error) {
    console.error('Restore Backup Error:', error.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
