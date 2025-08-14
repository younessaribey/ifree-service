import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// MUI Components
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Paper,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme
} from '@mui/material';

// Icons
import {
  PhoneIphone,
  CheckCircle,
  Security,
  CreditCard,
  Speed,
  History,
  AccountCircle
} from '@mui/icons-material';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const theme = useTheme();
  
  // Features list
  const features = [
    {
      icon: <Security color="primary" fontSize="large" />,
      title: 'Accurate IMEI Checks',
      description: 'Get detailed and accurate information about any device using our professional IMEI check service.'
    },
    {
      icon: <Speed color="primary" fontSize="large" />,
      title: 'Fast Results',
      description: 'Most checks are processed within seconds, giving you immediate access to device information.'
    },
    {
      icon: <History color="primary" fontSize="large" />,
      title: 'Check History',
      description: 'Access your past IMEI checks anytime from your account dashboard.'
    },
    {
      icon: <CreditCard color="primary" fontSize="large" />,
      title: 'Credit System',
      description: 'Simple pay-as-you-go credit system with bonus credits for larger purchases.'
    }
  ];
  
  // Service steps
  const steps = [
    {
      number: 1,
      title: 'Create an Account',
      description: 'Sign up for a free account to access our IMEI check services.'
    },
    {
      number: 2,
      title: 'Purchase Credits',
      description: 'Buy credits to use for IMEI checks. The more you buy, the more you save!'
    },
    {
      number: 3,
      title: 'Enter IMEI Number',
      description: 'Input the IMEI number of the device you want to check.'
    },
    {
      number: 4,
      title: 'Get Results',
      description: 'Instantly receive detailed information about the device.'
    }
  ];
  
  return (
    <Box sx={{ width: '100%' }}>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: 10,
          position: 'relative',
          overflow: 'hidden',
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle at 20% 50%, rgba(38, 98, 211, 0.7) 0%, rgba(25, 118, 210, 0.5) 50%, rgba(25, 118, 210, 0.3) 100%)',
            zIndex: 1
          }
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="h2" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
                Professional IMEI Check Service
              </Typography>
              <Typography variant="h6" sx={{ mb: 4, fontWeight: 400, opacity: 0.9 }}>
                Verify device information, check carrier status, and more with our comprehensive IMEI check services.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {isAuthenticated ? (
                  <Button
                    component={RouterLink}
                    to="/imei-check"
                    variant="contained"
                    color="secondary"
                    size="large"
                    startIcon={<PhoneIphone />}
                    sx={{ fontWeight: 600 }}
                  >
                    Check IMEI Now
                  </Button>
                ) : (
                  <>
                    <Button
                      component={RouterLink}
                      to="/register"
                      variant="contained"
                      color="secondary"
                      size="large"
                      startIcon={<AccountCircle />}
                      sx={{ fontWeight: 600 }}
                    >
                      Get Started
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/login"
                      variant="outlined"
                      size="large"
                      sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.1)' } }}
                    >
                      Login
                    </Button>
                  </>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  p: 3,
                  borderRadius: 2,
                  boxShadow: 5,
                  transform: 'rotate(-3deg)',
                  position: 'relative'
                }}
              >
                <Typography variant="h6" component="h3" gutterBottom color="primary">
                  Sample IMEI Check
                </Typography>
                <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                  <Typography variant="body2"><strong>IMEI:</strong> 35891908XXXXXXX</Typography>
                  <Typography variant="body2"><strong>Model:</strong> iPhone 13 Pro</Typography>
                  <Typography variant="body2"><strong>Carrier:</strong> Unlocked</Typography>
                  <Typography variant="body2"><strong>Activation Status:</strong> Clean</Typography>
                </Box>
                <Box
                  sx={{
                    position: 'absolute',
                    right: -15,
                    top: -15,
                    bgcolor: 'success.main',
                    color: 'white',
                    p: 1,
                    borderRadius: '50%',
                    width: 40,
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 2
                  }}
                >
                  <CheckCircle />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
            Our IMEI Check Features
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto' }}>
            Our comprehensive IMEI check service provides detailed information about mobile devices using the official iFreeiCloud API.
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ height: '100%', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 4 } }}>
                <CardContent sx={{ textAlign: 'center', p: 3 }}>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      
      {/* How It Works Section */}
      <Box sx={{ bgcolor: 'grey.100', py: 8 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
              How It Works
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto' }}>
              Getting started with our IMEI check service is simple and straightforward.
            </Typography>
          </Box>
          
          <Grid container spacing={4}>
            {steps.map((step, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    height: '100%',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: 8,
                      height: '100%',
                      bgcolor: 'primary.main'
                    }
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 15,
                      right: 15,
                      width: 36,
                      height: 36,
                      bgcolor: 'primary.main',
                      color: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700
                    }}
                  >
                    {step.number}
                  </Box>
                  <Box sx={{ pl: 2 }}>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {step.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {step.description}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
          
          <Box sx={{ textAlign: 'center', mt: 6 }}>
            <Button
              component={RouterLink}
              to={isAuthenticated ? '/imei-check' : '/register'}
              variant="contained"
              color="primary"
              size="large"
              sx={{ fontWeight: 600, px: 4 }}
            >
              {isAuthenticated ? 'Check IMEI Now' : 'Create Your Account'}
            </Button>
          </Box>
        </Container>
      </Box>
      
      {/* Service Information Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700 }}>
              Why Choose Our IMEI Check Service
            </Typography>
            <Typography variant="body1" paragraph>
              Our IMEI check service uses the official iFreeiCloud API to provide accurate and reliable information about mobile devices.
            </Typography>
            
            <Divider sx={{ my: 3 }} />
            
            <List>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Official API Integration" 
                  secondary="We use the official iFreeiCloud API to ensure accurate results."
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Multiple Check Options" 
                  secondary="Various service levels available to meet your specific needs."
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Secure and Private" 
                  secondary="Your data and check history are kept secure and private."
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Dedicated Support" 
                  secondary="Our team is ready to assist you with any questions or issues."
                />
              </ListItem>
            </List>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              src="https://dummyimage.com/600x400/1976d2/ffffff&text=IMEI+Check+Service"
              alt="IMEI Check Service"
              sx={{
                width: '100%',
                height: 'auto',
                borderRadius: 2,
                boxShadow: 3
              }}
            />
          </Grid>
        </Grid>
      </Container>
      
      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: 'primary.dark',
          color: 'white',
          py: 6,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h5" component="h2" gutterBottom>
            Ready to check your device?
          </Typography>
          <Typography variant="body1" sx={{ mb: 4, opacity: 0.9 }}>
            Create an account now and get 3 free credits to start checking your devices.
          </Typography>
          <Button
            component={RouterLink}
            to={isAuthenticated ? '/imei-check' : '/register'}
            variant="contained"
            color="secondary"
            size="large"
            sx={{ fontWeight: 600, px: 4 }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Get Started for Free'}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
