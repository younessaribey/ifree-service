import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

// MUI Components
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  TextField,
  Avatar,
  Divider,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Tabs,
  Tab,
  Card,
  CardContent
} from '@mui/material';

// Icons
import {
  Person,
  Email,
  DateRange,
  Security,
  AccountCircle,
  MonetizationOn,
  History as HistoryIcon,
  Save
} from '@mui/icons-material';

// Tab Panel Component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Profile = () => {
  const { user, getUserProfile } = useAuth();
  
  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Load user data
  useEffect(() => {
    if (user) {
      setFormData({
        ...formData,
        name: user.name || '',
        email: user.email || ''
      });
    }
    
    // Fetch transactions if on transactions tab
    if (tabValue === 2) {
      fetchTransactions();
    }
  }, [user, tabValue]);
  
  // Fetch transactions history
  const fetchTransactions = async () => {
    try {
      setTransactionsLoading(true);
      const res = await axios.get('/api/credits/transactions');
      setTransactions(res.data.transactions || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setTransactionsLoading(false);
    }
  };
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset alert messages
    setError('');
    setSuccess('');
    
    // Validate passwords if attempting to change password
    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmPassword) {
        setError('New passwords do not match');
        return;
      }
      
      if (formData.newPassword.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      
      if (!formData.currentPassword) {
        setError('Current password is required to set a new password');
        return;
      }
    }
    
    try {
      setLoading(true);
      
      // Prepare data to update
      const updateData = {
        name: formData.name
      };
      
      // Include password change if provided
      if (formData.newPassword && formData.currentPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }
      
      // Call API to update profile
      const res = await axios.put('/api/users/profile', updateData);
      
      // Refresh user profile
      await getUserProfile();
      
      // Show success message
      setSuccess('Profile updated successfully');
      
      // Clear password fields
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Update profile error:', error);
      setError(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, display: 'flex', alignItems: 'center' }}>
          <AccountCircle sx={{ mr: 1 }} />
          My Profile
        </Typography>
        
        <Paper elevation={3} sx={{ mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="profile tabs"
              centered
            >
              <Tab label="Profile Information" />
              <Tab label="Security Settings" />
              <Tab label="Transaction History" />
            </Tabs>
          </Box>
          
          {/* Profile Information Tab */}
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: 'primary.main',
                      fontSize: '3rem',
                      mb: 2
                    }}
                  >
                    {user?.name?.charAt(0) || 'U'}
                  </Avatar>
                  
                  <Typography variant="h6" gutterBottom>
                    {user?.name}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <MonetizationOn color="primary" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      <strong>{user?.credits || 0}</strong> Credits
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Account Role: {user?.role === 'admin' ? 'Administrator' : 'Regular User'}
                  </Typography>
                  
                  <Button
                    variant="outlined"
                    color="primary"
                    sx={{ mt: 2 }}
                    component="a"
                    href="/buy-credits"
                  >
                    Buy More Credits
                  </Button>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <form onSubmit={handleSubmit}>
                  {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {error}
                    </Alert>
                  )}
                  
                  {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                      {success}
                    </Alert>
                  )}
                  
                  <TextField
                    name="name"
                    label="Full Name"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={formData.name}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: <Person color="action" sx={{ mr: 1 }} />,
                    }}
                  />
                  
                  <TextField
                    name="email"
                    label="Email Address"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={formData.email}
                    InputProps={{
                      startAdornment: <Email color="action" sx={{ mr: 1 }} />,
                      readOnly: true
                    }}
                    helperText="Email address cannot be changed"
                  />
                  
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <DateRange fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                      Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                    </Typography>
                  </Box>
                  
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    sx={{ mt: 3 }}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Save />}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </Grid>
            </Grid>
          </TabPanel>
          
          {/* Security Settings Tab */}
          <TabPanel value={tabValue} index={1}>
            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} md={8}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                    <Security sx={{ mr: 1 }} />
                    Change Password
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                </Box>
                
                <form onSubmit={handleSubmit}>
                  {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {error}
                    </Alert>
                  )}
                  
                  {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                      {success}
                    </Alert>
                  )}
                  
                  <TextField
                    name="currentPassword"
                    label="Current Password"
                    type="password"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={formData.currentPassword}
                    onChange={handleChange}
                  />
                  
                  <TextField
                    name="newPassword"
                    label="New Password"
                    type="password"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={formData.newPassword}
                    onChange={handleChange}
                    helperText="Must be at least 6 characters"
                  />
                  
                  <TextField
                    name="confirmPassword"
                    label="Confirm New Password"
                    type="password"
                    variant="outlined"
                    fullWidth
                    margin="normal"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={formData.newPassword !== formData.confirmPassword && formData.confirmPassword !== ''}
                    helperText={formData.newPassword !== formData.confirmPassword && formData.confirmPassword !== '' ? 'Passwords do not match' : ''}
                  />
                  
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    sx={{ mt: 3 }}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Save />}
                  >
                    {loading ? 'Saving...' : 'Update Password'}
                  </Button>
                </form>
              </Grid>
            </Grid>
          </TabPanel>
          
          {/* Transaction History Tab */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <HistoryIcon sx={{ mr: 1 }} />
              Credit Purchase History
            </Typography>
            
            {transactionsLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : transactions.length === 0 ? (
              <Alert severity="info">
                You haven't made any credit purchases yet.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {/* Placeholder transactions if none available */}
                {(transactions.length > 0 ? transactions : [
                  { id: 1, amount: 10, credits: 12, status: 'completed', createdAt: new Date().toISOString() },
                  { id: 2, amount: 20, credits: 25, status: 'completed', createdAt: new Date(Date.now() - 86400000).toISOString() }
                ]).map(transaction => (
                  <Grid item xs={12} key={transaction.id || transaction._id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Grid container alignItems="center">
                          <Grid item xs={12} sm={3}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              ${transaction.amount.toFixed(2)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {new Date(transaction.createdAt).toLocaleDateString()}
                            </Typography>
                          </Grid>
                          
                          <Grid item xs={12} sm={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <MonetizationOn color="primary" sx={{ mr: 1 }} />
                              <Typography variant="body1">
                                {transaction.credits} Credits
                              </Typography>
                            </Box>
                          </Grid>
                          
                          <Grid item xs={12} sm={3}>
                            <Box 
                              component="span" 
                              sx={{ 
                                px: 1.5, 
                                py: 0.5, 
                                borderRadius: 1,
                                typography: 'body2',
                                bgcolor: transaction.status === 'completed' ? 'success.light' : 'warning.light',
                                color: transaction.status === 'completed' ? 'success.dark' : 'warning.dark',
                                textTransform: 'capitalize'
                              }}
                            >
                              {transaction.status}
                            </Box>
                          </Grid>
                          
                          <Grid item xs={12} sm={3} sx={{ textAlign: { sm: 'right' } }}>
                            <Typography variant="body2" color="text.secondary">
                              Transaction ID:
                            </Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                              {transaction.transactionId || `TXID-${transaction.id}`}
                            </Typography>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>
        </Paper>
      </Box>
    </Container>
  );
};

export default Profile;
