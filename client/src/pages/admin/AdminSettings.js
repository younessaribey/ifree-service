import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  CardHeader,
  Switch,
  FormControlLabel,
  Divider,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert
} from '@mui/material';
import {
  Save,
  ExpandMore,
  CloudUpload,
  SettingsBackupRestore
} from '@mui/icons-material';

const AdminSettings = () => {
  // States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    siteName: 'iFreeiCloud Service',
    defaultCredits: 10,
    minCheckCredits: 1,
    allowRegistration: true,
    maintenanceMode: false,
    backupEnabled: true,
    backupFrequency: 'daily',
    emailNotifications: true
  });
  const [backupStatus, setBackupStatus] = useState({
    lastBackup: null,
    backupSize: null,
    backupCount: 0
  });

  // Load settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/admin/settings', {
        headers: {
          'x-auth-token': token
        }
      });
      
      if (res.data && res.data.success) {
        setSettings(res.data.settings);
        if (res.data.settings.backupStatus) {
          setBackupStatus(res.data.settings.backupStatus);
        }
      } else {
        // Use defaults if API call succeeds but returns no data
        toast.info('Using default settings');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
      // Use default values if API fails
      setBackupStatus({
        lastBackup: new Date().toISOString(),
        backupSize: '1.2 MB',
        backupCount: 5
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle settings change
  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    // For switch components, use checked property
    if (name === 'allowRegistration' || name === 'maintenanceMode' || name === 'backupEnabled' || name === 'emailNotifications') {
      setSettings(prev => ({ ...prev, [name]: checked }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  // Save settings
  const saveSettings = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/admin/settings', settings, {
        headers: {
          'x-auth-token': token,
          'Content-Type': 'application/json'
        }
      });
      
      if (res.data && res.data.success) {
        toast.success('Settings saved successfully');
        // Update settings with any changes from the server
        if (res.data.settings) {
          setSettings(res.data.settings);
          if (res.data.settings.backupStatus) {
            setBackupStatus(res.data.settings.backupStatus);
          }
        }
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Create database backup
  const createBackup = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/admin/backup', {}, {
        headers: {
          'x-auth-token': token
        }
      });
      
      if (res.data && res.data.success) {
        toast.success('Backup created successfully');
        
        // Update backup status from the response
        if (res.data.backupStatus) {
          setBackupStatus(res.data.backupStatus);
        } else {
          setBackupStatus({
            ...backupStatus,
            lastBackup: new Date().toISOString(),
            backupCount: backupStatus.backupCount + 1
          });
        }
      } else {
        toast.error('Failed to create backup');
      }
    } catch (error) {
      console.error('Error creating backup:', error);
      toast.error(error.response?.data?.error || 'Failed to create backup');
    } finally {
      setLoading(false);
    }
  };

  // Restore database from backup
  const restoreBackup = async () => {
    if (!window.confirm('Are you sure you want to restore from the latest backup? This will overwrite all current data.')) {
      return;
    }
    
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/admin/restore', {}, {
        headers: {
          'x-auth-token': token
        }
      });
      
      if (res.data && res.data.success) {
        toast.success('Database restored successfully');
        // Refresh settings after restore
        fetchSettings();
      } else {
        toast.error('Failed to restore database');
      }
    } catch (error) {
      console.error('Error restoring database:', error);
      toast.error(error.response?.data?.error || 'Failed to restore database');
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  if (loading && !settings) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>Admin Settings</Typography>
      
      <Grid container spacing={3}>
        {/* General Settings */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="General Settings" />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Site Name"
                    name="siteName"
                    value={settings.siteName}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Default Credits for New Users"
                    name="defaultCredits"
                    type="number"
                    value={settings.defaultCredits}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Minimum Credits per Check"
                    name="minCheckCredits"
                    type="number"
                    value={settings.minCheckCredits}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.allowRegistration}
                        onChange={handleChange}
                        name="allowRegistration"
                        color="primary"
                      />
                    }
                    label="Allow User Registration"
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.maintenanceMode}
                        onChange={handleChange}
                        name="maintenanceMode"
                        color="warning"
                      />
                    }
                    label="Maintenance Mode"
                  />
                  {settings.maintenanceMode && (
                    <Alert severity="warning" sx={{ mt: 1 }}>
                      When enabled, only admin users will be able to access the site.
                    </Alert>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Backup Settings */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Database Backup" />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.backupEnabled}
                        onChange={handleChange}
                        name="backupEnabled"
                        color="primary"
                      />
                    }
                    label="Automatic Backups"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Backup Frequency"
                    name="backupFrequency"
                    value={settings.backupFrequency}
                    onChange={handleChange}
                    SelectProps={{
                      native: true,
                    }}
                    disabled={!settings.backupEnabled}
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" gutterBottom>
                    Last Backup: {formatDate(backupStatus.lastBackup)}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    Backup Size: {backupStatus.backupSize || 'N/A'}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    Total Backups: {backupStatus.backupCount}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      variant="contained"
                      startIcon={<CloudUpload />}
                      onClick={createBackup}
                      disabled={loading}
                    >
                      Create Backup Now
                    </Button>
                    <Button
                      variant="outlined"
                      color="warning"
                      startIcon={<SettingsBackupRestore />}
                      onClick={restoreBackup}
                      disabled={loading || !backupStatus.lastBackup}
                    >
                      Restore Latest Backup
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Advanced Settings */}
        <Grid item xs={12}>
          <Accordion>
            <AccordionSummary
              expandIcon={<ExpandMore />}
              aria-controls="advanced-settings"
              id="advanced-settings-header"
            >
              <Typography>Advanced Settings</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.emailNotifications}
                        onChange={handleChange}
                        name="emailNotifications"
                        color="primary"
                      />
                    }
                    label="Email Notifications"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    These settings should be changed with caution as they can affect the system's functionality.
                  </Alert>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Grid>
      </Grid>
      
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Save />}
          onClick={saveSettings}
          disabled={saving}
        >
          {saving ? <CircularProgress size={24} /> : 'Save Settings'}
        </Button>
      </Box>
    </Box>
  );
};

export default AdminSettings;
