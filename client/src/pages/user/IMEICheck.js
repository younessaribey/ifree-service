import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';

// MUI Components
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  AlertTitle,
} from '@mui/material';
import { CheckCircle, PhoneIphone, Search } from '@mui/icons-material';

const IMEICheck = () => {
  // Always retrieve token from localStorage for reliability
  const localToken = localStorage.getItem('token');
  const { user, updateCredits } = useAuth();
  const navigate = useNavigate();
  
  // States
  const [imei, setImei] = useState('');
  const [serviceId, setServiceId] = useState(0);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingServices, setLoadingServices] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  // Load available services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get('/api/imei/services');
        setServices(res.data.services);
      } catch (error) {
        console.error('Error fetching services:', error);
        toast.error('Failed to load services');
      } finally {
        setLoadingServices(false);
      }
    };
    
    fetchServices();
  }, []);
  
  // Handle IMEI input change
  const handleImeiChange = (e) => {
    // Only allow numbers, limit to 15 digits
    const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 15);
    setImei(value);
  };
  
  // Handle service selection
  const handleServiceChange = (e) => {
    setServiceId(e.target.value);
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    // DEBUG: log values before request
    console.log('IMEI:', imei);
    console.log('serviceId:', serviceId);
    console.log('Token:', user?.token);

    e.preventDefault();
    
    // Validate IMEI (basic validation)
    if (!imei || imei.length < 14) {
      setError('Please enter a valid IMEI number (14-15 digits)');
      return;
    }
    
    // Clear previous results/errors
    setError('');
    setResult(null);
    setLoading(true);
    
    try {
      // Call API to check IMEI
      const res = await axios.post(
        '/api/imei/check',
        { imei, serviceId },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-auth-token': (localToken || user?.token || '')
          }
        }
      );
      
      // Update user credits
      updateCredits(res.data.remainingCredits);
      
      // Set result
      setResult({
        message: res.data.response,
        details: res.data.details
      });
      
      // Success message
      toast.success('IMEI check completed successfully');
    } catch (error) {
      // DEBUG: log full error response
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      }
      console.error('IMEI Check Error:', error);
      setError(error.response?.data?.error || 'Failed to check IMEI');
      toast.error(error.response?.data?.error || 'Failed to check IMEI');
    } finally {
      setLoading(false);
    }
  };
  
  // Redirect to buy credits if user has no credits
  const handleBuyCredits = () => {
    navigate('/buy-credits');
  };
  
  // Display service price based on selected service
  const getServicePrice = () => {
    const selectedService = services.find(s => s.id === serviceId);
    return selectedService ? selectedService.price : 1;
  };
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, textAlign: 'center', mb: 3 }}>
          <PhoneIphone sx={{ mr: 1, verticalAlign: 'middle' }} />
          IMEI Check Service
        </Typography>
        
        <Grid container spacing={4}>
          {/* Left Column - Form */}
          <Grid item xs={12} md={5}>
            <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" component="h2" gutterBottom>
                Check Your Device
              </Typography>
              
              {user && user.credits <= 0 ? (
                <Alert severity="warning" sx={{ mb: 3 }}>
                  <AlertTitle>No Credits Available</AlertTitle>
                  You don't have enough credits to perform an IMEI check.
                  <Button 
                    variant="outlined" 
                    color="warning" 
                    size="small" 
                    onClick={handleBuyCredits}
                    sx={{ mt: 1 }}
                  >
                    Buy Credits
                  </Button>
                </Alert>
              ) : (
                <Alert severity="info" sx={{ mb: 3 }}>
                  <AlertTitle>Credits Available: {user?.credits || 0}</AlertTitle>
                  This check will use {getServicePrice()} credit(s).
                </Alert>
              )}
              
              <form onSubmit={handleSubmit}>
                <TextField
                  label="IMEI Number"
                  fullWidth
                  variant="outlined"
                  margin="normal"
                  value={imei}
                  onChange={handleImeiChange}
                  placeholder="Enter 15-digit IMEI"
                  helperText="You can find your IMEI by dialing *#06# on your device"
                  required
                  inputProps={{ maxLength: 15 }}
                  error={!!error}
                  disabled={loading}
                />
                
                <FormControl fullWidth margin="normal">
                  <InputLabel>Service Type</InputLabel>
                  <Select
                    value={serviceId}
                    onChange={handleServiceChange}
                    label="Service Type"
                    disabled={loadingServices || loading}
                  >
                    {loadingServices ? (
                      <MenuItem value={0}>Loading services...</MenuItem>
                    ) : (
                      services.map(service => (
                        <MenuItem key={service.id} value={service.id}>
                          {service.name} ({service.price} credit{service.price !== 1 ? 's' : ''})
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
                
                {error && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                  </Alert>
                )}
                
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  sx={{ mt: 3 }}
                  disabled={loading || loadingServices || !imei || user?.credits <= 0}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Search />}
                >
                  {loading ? 'Checking...' : 'Check IMEI'}
                </Button>
              </form>
            </Paper>
          </Grid>
          
          {/* Right Column - Results */}
          <Grid item xs={12} md={7}>
            <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" component="h2" gutterBottom>
                Check Results
              </Typography>
              
              {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10 }}>
                  <CircularProgress />
                  <Typography variant="body1" sx={{ mt: 2 }}>
                    Processing your request...
                  </Typography>
                </Box>
              ) : result ? (
                <Box>
                  <Alert severity="success" sx={{ mb: 3 }}>
  <AlertTitle>Check Completed</AlertTitle>
  {result.message && (
    <span style={{ display: 'block', marginTop: 8 }} dangerouslySetInnerHTML={{ __html: result.message }} />
  )}
  {result.response && (
    <Typography variant="body1" sx={{ mt: 2, fontWeight: 500 }}>
      {result.response}
    </Typography>
  )}
  {result.object && typeof result.object === 'object' && Object.keys(result.object).length > 0 && (
    <Box sx={{ mt: 2, background: '#f8f9fa', borderRadius: 2, p: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Device Details</Typography>
      <List>
        {Object.entries(result.object).map(([key, value]) => (
          <ListItem key={key} sx={{ py: 0.5 }}>
            <ListItemText
              primary={key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
              secondary={value?.toString() || 'N/A'}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  )}
</Alert>

{result.details && Object.keys(result.details).length > 0 && (
  <Card sx={{ mb: 3 }}>
    <CardContent>
      <Typography variant="h6" component="h3" gutterBottom>
        <CheckCircle color="success" sx={{ mr: 1, verticalAlign: 'middle' }} />
        Device Information
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <List>
        {Object.entries(result.details).map(([key, value]) => (
          <ListItem key={key} sx={{ py: 1 }}>
            <ListItemText
              primary={key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
              secondary={value?.toString() || 'N/A'}
            />
          </ListItem>
        ))}
      </List>
    </CardContent>
  </Card>
)}
                  
                  <Card sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" component="h3" gutterBottom>
                        Full API Response
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <Box sx={{ background: '#f4f4f4', borderRadius: 2, p: 2, overflowX: 'auto' }}>
                        <pre style={{ margin: 0, fontSize: 13 }}>{JSON.stringify(result, null, 2)}</pre>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              ) : (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  py: 10,
                  color: 'text.secondary' 
                }}>
                  <PhoneIphone sx={{ fontSize: 60, mb: 2, opacity: 0.6 }} />
                  <Typography variant="body1">
                    Enter your IMEI number and select a service to see the results here.
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
        
        {/* Service Information */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            Our Services
          </Typography>
          
          <Grid container spacing={3}>
            {services.map(service => (
              <Grid item xs={12} sm={6} md={3} key={service.id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {service.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {service.description}
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {service.price} Credit{service.price !== 1 ? 's' : ''}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
    </Container>
  );
};

export default IMEICheck;
