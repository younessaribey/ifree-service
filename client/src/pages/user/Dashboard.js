import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

// MUI Components
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  LinearProgress,
  Avatar
} from '@mui/material';

// Icons
import {
  CreditCard,
  PhoneIphone,
  History,
  Visibility,
  MonetizationOn,
  Person,
  CheckCircle,
  ArrowForward
} from '@mui/icons-material';

const Dashboard = () => {
  const { user, getUserProfile } = useAuth();
  const [recentChecks, setRecentChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Refresh user data to get latest credits
        await getUserProfile();
        
        // Get recent IMEI checks
        const res = await axios.get('/api/imei/recent');
        setRecentChecks(res.data.checks || []);
      } catch (error) {
        console.error('Dashboard data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [getUserProfile]);
  
  // If no recent checks available, use sample data
  const sampleChecks = [
    {
      _id: '1',
      imei: '35891908XXXXXX1',
      serviceId: 0,
      result: 'Clean',
      createdAt: new Date().toISOString(),
      details: { model: 'iPhone 13' }
    },
    {
      _id: '2',
      imei: '35891908XXXXXX2',
      serviceId: 1,
      result: 'Clean',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      details: { model: 'Samsung Galaxy S21' }
    }
  ];
  
  const displayChecks = recentChecks.length > 0 ? recentChecks : sampleChecks;
  
  // Quick actions for dashboard
  const quickActions = [
    {
      title: 'Check IMEI',
      description: 'Check device information using IMEI number',
      icon: <PhoneIphone color="primary" />,
      path: '/imei-check',
      color: '#1976d2'
    },
    {
      title: 'Buy Credits',
      description: 'Purchase more credits for IMEI checks',
      icon: <CreditCard color="secondary" />,
      path: '/buy-credits',
      color: '#f50057'
    },
    {
      title: 'View History',
      description: 'Access your past IMEI check results',
      icon: <History color="action" />,
      path: '/history',
      color: '#757575'
    }
  ];
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Dashboard
        </Typography>
        
        {loading ? (
          <LinearProgress />
        ) : (
          <Grid container spacing={4}>
            {/* User Summary Card */}
            <Grid item xs={12} md={4}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: 'primary.main', 
                        width: 56, 
                        height: 56,
                        mr: 2
                      }}
                    >
                      <Person fontSize="large" />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{user?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {user?.email}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <MonetizationOn color="primary" sx={{ mr: 1 }} />
                    <Typography variant="body1">Available Credits</Typography>
                  </Box>
                  
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    mb: 2
                  }}>
                    <Typography variant="h4" color="primary.main" sx={{ fontWeight: 700 }}>
                      {user?.credits || 0}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      color="primary"
                      component={RouterLink}
                      to="/buy-credits"
                      startIcon={<CreditCard />}
                    >
                      Buy More
                    </Button>
                  </Box>
                </CardContent>
                <CardActions sx={{ bgcolor: 'grey.100', px: 2, py: 1.5 }}>
                  <Button 
                    size="small" 
                    component={RouterLink} 
                    to="/profile"
                    startIcon={<Person />}
                  >
                    View Profile
                  </Button>
                </CardActions>
              </Card>
            </Grid>
            
            {/* Quick Actions */}
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Grid container spacing={3}>
                {quickActions.map((action, index) => (
                  <Grid item xs={12} sm={4} key={index}>
                    <Paper
                      elevation={2}
                      sx={{
                        p: 2,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: '0.3s',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: 3
                        },
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: 5,
                          height: '100%',
                          bgcolor: action.color
                        }
                      }}
                    >
                      <Box sx={{ pl: 1 }}>
                        <Box sx={{ mb: 1 }}>
                          {action.icon}
                        </Box>
                        <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
                          {action.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {action.description}
                        </Typography>
                        <Button
                          component={RouterLink}
                          to={action.path}
                          color="primary"
                          size="small"
                          endIcon={<ArrowForward />}
                          sx={{ mt: 'auto' }}
                        >
                          Go
                        </Button>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>
            
            {/* Recent IMEI Checks */}
            <Grid item xs={12}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  mb: 2
                }}>
                  <Typography variant="h6">
                    Recent IMEI Checks
                  </Typography>
                  <Button
                    component={RouterLink}
                    to="/history"
                    endIcon={<ArrowForward />}
                    size="small"
                  >
                    View All
                  </Button>
                </Box>
                
                <Divider sx={{ mb: 2 }} />
                
                <List>
                  {displayChecks.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <Typography variant="body1" color="text.secondary">
                        No recent IMEI checks found
                      </Typography>
                      <Button
                        variant="contained"
                        color="primary"
                        component={RouterLink}
                        to="/imei-check"
                        sx={{ mt: 2 }}
                        startIcon={<PhoneIphone />}
                      >
                        Check an IMEI
                      </Button>
                    </Box>
                  ) : (
                    displayChecks.map((check, index) => (
                      <React.Fragment key={check._id || index}>
                        <ListItem>
                          <ListItemIcon>
                            <CheckCircle color="success" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body1" fontWeight={500}>
                                  {check.imei}
                                </Typography>
                                <Chip 
                                  label={check.result || "Completed"} 
                                  size="small" 
                                  color="success" 
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <>
                                {check.details?.model || "Device"} &bull; {new Date(check.createdAt).toLocaleDateString()}
                              </>
                            }
                          />
                          <ListItemSecondaryAction>
                            <IconButton 
                              edge="end" 
                              component={RouterLink} 
                              to={`/history/${check._id}`}
                            >
                              <Visibility />
                            </IconButton>
                          </ListItemSecondaryAction>
                        </ListItem>
                        {index < displayChecks.length - 1 && <Divider />}
                      </React.Fragment>
                    ))
                  )}
                </List>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;
