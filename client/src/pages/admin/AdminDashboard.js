import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Tabs,
  Tab,
  Divider,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  PeopleAlt as PeopleIcon,
  CreditCard as CreditCardIcon,
  Settings as SettingsIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  Person as PersonIcon,
  Star as StarIcon,
  ArrowUpward as ArrowUpwardIcon
} from '@mui/icons-material';

// Admin components
import UserManagement from './UserManagement';
import CreditManagement from './CreditManagement';
import AdminSettings from './AdminSettings';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  // Fetch admin dashboard statistics
  useEffect(() => {
    fetchAdminStats();
  }, []);
  
  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      } else {
        console.error('Failed to fetch admin stats');
        // Use dummy data for development
        setStats({
          totalUsers: 25,
          totalCredits: 1250,
          totalChecks: 487,
          totalTransactions: 152,
          recentChecks: [
            { id: 1, imei: '123456789012345', result: 'Clean' },
            { id: 2, imei: '987654321098765', result: 'Lost/Stolen' }
          ],
          recentTransactions: [
            { id: 1, userId: 1, amount: 50, status: 'completed' },
            { id: 2, userId: 3, amount: 20, status: 'completed' }
          ]
        });
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Render the selected tab content
  const renderTabContent = () => {
    switch (tabValue) {
      case 0: // Dashboard
        return (
          <Box sx={{ mt: 3 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                {/* Key metrics section */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ height: '100%', bgcolor: 'primary.light', color: 'white' }}>
                      <CardContent>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                          {stats?.totalUsers || 0}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          <PeopleIcon sx={{ mr: 1 }} />
                          <Typography variant="body1">Registered Users</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ height: '100%', bgcolor: 'success.light', color: 'white' }}>
                      <CardContent>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                          {stats?.totalCredits || 0}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          <CreditCardIcon sx={{ mr: 1 }} />
                          <Typography variant="body1">Total Credits</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ height: '100%', bgcolor: 'info.light', color: 'white' }}>
                      <CardContent>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                          {stats?.totalChecks || 0}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          <AssessmentIcon sx={{ mr: 1 }} />
                          <Typography variant="body1">IMEI Checks</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ height: '100%', bgcolor: 'secondary.light', color: 'white' }}>
                      <CardContent>
                        <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
                          {stats?.totalTransactions || 0}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          <TimelineIcon sx={{ mr: 1 }} />
                          <Typography variant="body1">Transactions</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
                
                {/* Admin shortcuts and recent activity */}
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                      <CardHeader title="Administration" />
                      <Divider />
                      <CardContent>
                        <List>
                          <ListItem button onClick={() => setTabValue(1)}>
                            <ListItemIcon>
                              <PeopleIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText primary="User Management" secondary="Manage accounts and permissions" />
                          </ListItem>
                          <ListItem button onClick={() => setTabValue(2)}>
                            <ListItemIcon>
                              <CreditCardIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText primary="Credit Management" secondary="Handle credits and transactions" />
                          </ListItem>
                          <ListItem button onClick={() => setTabValue(3)}>
                            <ListItemIcon>
                              <SettingsIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText primary="System Settings" secondary="Configure platform settings" />
                          </ListItem>
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                      <CardHeader title="Recent IMEI Checks" />
                      <Divider />
                      <CardContent>
                        {stats?.recentChecks?.length > 0 ? (
                          <List>
                            {stats.recentChecks.map((check) => (
                              <ListItem key={check.id}>
                                <ListItemIcon>
                                  <StarIcon color={check.result.toLowerCase().includes('clean') ? 'success' : 'error'} />
                                </ListItemIcon>
                                <ListItemText 
                                  primary={check.imei} 
                                  secondary={`${check.result} - ${new Date(check.createdAt || Date.now()).toLocaleString()}`} 
                                />
                              </ListItem>
                            ))}
                          </List>
                        ) : (
                          <Typography variant="body2" align="center" sx={{ py: 2 }}>
                            No recent checks found
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card sx={{ height: '100%' }}>
                      <CardHeader title="Recent Transactions" />
                      <Divider />
                      <CardContent>
                        {stats?.recentTransactions?.length > 0 ? (
                          <List>
                            {stats.recentTransactions.map((transaction) => (
                              <ListItem key={transaction.id}>
                                <ListItemIcon>
                                  <ArrowUpwardIcon 
                                    color={transaction.amount > 0 ? 'success' : 'error'}
                                    sx={{ transform: transaction.amount < 0 ? 'rotate(180deg)' : 'none' }}
                                  />
                                </ListItemIcon>
                                <ListItemText 
                                  primary={`${transaction.amount > 0 ? '+' : ''}${transaction.amount} Credits`} 
                                  secondary={`User ID: ${transaction.userId} - ${new Date(transaction.createdAt || Date.now()).toLocaleString()}`} 
                                />
                              </ListItem>
                            ))}
                          </List>
                        ) : (
                          <Typography variant="body2" align="center" sx={{ py: 2 }}>
                            No recent transactions found
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </>
            )}
          </Box>
        );
      case 1: // User Management
        return <UserManagement />;
      case 2: // Credit Management
        return <CreditManagement />;
      case 3: // Admin Settings
        return <AdminSettings />;
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Admin Dashboard
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            aria-label="admin dashboard tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab icon={<DashboardIcon />} label="Dashboard" />
            <Tab icon={<PeopleIcon />} label="User Management" />
            <Tab icon={<CreditCardIcon />} label="Credit Management" />
            <Tab icon={<SettingsIcon />} label="Settings" />
          </Tabs>
        </Box>
        
        {renderTabContent()}
      </Paper>
    </Container>
  );
};

export default AdminDashboard;
