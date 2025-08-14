import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';

// MUI Components
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Divider,
  Paper,
  CircularProgress,
  Alert,
  Stack,
  Chip,
  Tooltip
} from '@mui/material';

// Icons
import {
  CreditCard,
  MonetizationOn,
  LocalOffer,
  ShoppingCartCheckout
} from '@mui/icons-material';

const BuyCredits = () => {
  const { user, updateCredits } = useAuth();
  const [creditPackages, setCreditPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Fetch credit packages on component mount
  useEffect(() => {
    const fetchCreditPackages = async () => {
      try {
        const res = await axios.get('/api/credits/packages');
        setCreditPackages(res.data.packages);
        
        // Select first package by default
        if (res.data.packages.length > 0) {
          setSelectedPackage(res.data.packages[0].id);
        }
      } catch (error) {
        console.error('Error fetching credit packages:', error);
        toast.error('Failed to load credit packages');
        
        // Fallback to sample packages if API fails
        const samplePackages = [
          { id: 1, credits: 5, price: 5, bonus: 0 },
          { id: 2, credits: 12, price: 10, bonus: 2 },
          { id: 3, credits: 25, price: 20, bonus: 5 },
          { id: 4, credits: 65, price: 50, bonus: 15 }
        ];
        
        setCreditPackages(samplePackages);
        setSelectedPackage(1);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCreditPackages();
  }, []);
  
  // Handle package selection
  const handlePackageChange = (event) => {
    setSelectedPackage(Number(event.target.value));
  };
  
  // Handle checkout/purchase
  const handlePurchase = async () => {
    if (!selectedPackage) {
      toast.warning('Please select a credit package');
      return;
    }
    
    setProcessing(true);
    
    try {
      // Get selected package details
      const packageInfo = creditPackages.find(p => p.id === selectedPackage);
      
      // Simulate payment process
      // In a real app, you would integrate with a payment gateway here
      setTimeout(async () => {
        try {
          // After payment is processed, add credits to user account
          const response = await axios.post('/api/credits/add', {
            amount: packageInfo.price,
            paymentId: `DEMO-${Date.now()}`
          });
          
          // Update user's credits in the context
          updateCredits(response.data.credits);
          
          toast.success(`Successfully purchased ${packageInfo.credits} credits!`);
        } catch (error) {
          console.error('Error adding credits:', error);
          toast.error('Failed to add credits to your account');
        } finally {
          setProcessing(false);
        }
      }, 2000);
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Payment processing failed');
      setProcessing(false);
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Buy Credits
        </Typography>
        
        <Typography variant="body1" paragraph color="text.secondary">
          Purchase credits to use for IMEI checks. The more credits you buy, the more bonus credits you receive!
        </Typography>
        
        <Grid container spacing={4}>
          {/* Credit Packages */}
          <Grid item xs={12} md={8}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Select Credit Package
              </Typography>
              
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <RadioGroup
                  value={selectedPackage}
                  onChange={handlePackageChange}
                >
                  <Grid container spacing={2}>
                    {creditPackages.map((pkg) => (
                      <Grid item xs={12} key={pkg.id}>
                        <Card 
                          variant="outlined"
                          sx={{ 
                            borderColor: selectedPackage === pkg.id ? 'primary.main' : 'divider',
                            borderWidth: selectedPackage === pkg.id ? 2 : 1,
                            position: 'relative',
                            overflow: 'hidden',
                            transition: '0.3s',
                            '&:hover': {
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          <FormControlLabel
                            value={pkg.id}
                            control={<Radio />}
                            label=""
                            sx={{ 
                              width: '100%', 
                              m: 0,
                              '& .MuiRadio-root': { position: 'absolute', right: 16, top: 16 }
                            }}
                          />
                          
                          <CardContent sx={{ pl: 4 }}>
                            <Grid container alignItems="center">
                              <Grid item xs={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <MonetizationOn color="primary" sx={{ fontSize: 36, mr: 2 }} />
                                  <Box>
                                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                      {pkg.credits} Credits
                                    </Typography>
                                    {pkg.bonus > 0 && (
                                      <Chip
                                        icon={<LocalOffer fontSize="small" />}
                                        label={`${pkg.bonus} Bonus Credits`}
                                        color="secondary"
                                        size="small"
                                      />
                                    )}
                                  </Box>
                                </Box>
                              </Grid>
                              <Grid item xs={6} sx={{ textAlign: 'right', pr: 6 }}>
                                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                  ${pkg.price.toFixed(2)}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  ${(pkg.price / pkg.credits).toFixed(2)} per credit
                                </Typography>
                              </Grid>
                            </Grid>
                          </CardContent>
                          
                          {pkg.bonus > 0 && (
                            <Box 
                              sx={{ 
                                position: 'absolute', 
                                top: 0, 
                                left: 0,
                                bgcolor: 'secondary.main',
                                color: 'white',
                                py: 0.5,
                                px: 1.5,
                                transform: 'rotate(-45deg) translateX(-20%) translateY(-50%)',
                                transformOrigin: '0% 0%',
                                fontSize: '0.75rem',
                                fontWeight: 600
                              }}
                            >
                              BEST VALUE
                            </Box>
                          )}
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </RadioGroup>
              )}
            </Paper>
          </Grid>
          
          {/* Order Summary */}
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body1">Current Credits:</Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {user?.credits || 0}
                  </Typography>
                </Box>
                
                {!loading && selectedPackage && (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body1">Credits to Add:</Typography>
                      <Typography variant="body1" fontWeight={500}>
                        {creditPackages.find(p => p.id === selectedPackage)?.credits || 0}
                      </Typography>
                    </Box>
                    
                    <Divider />
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body1">Total After Purchase:</Typography>
                      <Typography variant="body1" fontWeight={700} color="primary.main">
                        {(user?.credits || 0) + (creditPackages.find(p => p.id === selectedPackage)?.credits || 0)}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
                      <Typography variant="body1">Amount:</Typography>
                      <Typography variant="body1" fontWeight={700}>
                        ${creditPackages.find(p => p.id === selectedPackage)?.price.toFixed(2) || '0.00'}
                      </Typography>
                    </Box>
                  </>
                )}
              </Stack>
              
              <Button
                fullWidth
                variant="contained"
                color="primary"
                size="large"
                disabled={loading || processing || !selectedPackage}
                startIcon={processing ? <CircularProgress size={20} color="inherit" /> : <ShoppingCartCheckout />}
                onClick={handlePurchase}
                sx={{ mt: 3 }}
              >
                {processing ? 'Processing...' : 'Purchase Now'}
              </Button>
              
              <Alert severity="info" sx={{ mt: 3 }}>
                <Typography variant="body2">
                  This is a demonstration only. No actual payment will be processed.
                </Typography>
              </Alert>
            </Paper>
            
            <Box sx={{ mt: 3 }}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Payment Methods
                </Typography>
                <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                  <Tooltip title="Credit Card">
                    <CreditCard fontSize="large" color="action" />
                  </Tooltip>
                  <Tooltip title="PayPal">
                    <Box component="img" src="https://dummyimage.com/40x40/1976d2/ffffff&text=P" alt="PayPal" sx={{ borderRadius: 1 }} />
                  </Tooltip>
                  <Tooltip title="Apple Pay">
                    <Box component="img" src="https://dummyimage.com/40x40/000000/ffffff&text=A" alt="Apple Pay" sx={{ borderRadius: 1 }} />
                  </Tooltip>
                  <Tooltip title="Google Pay">
                    <Box component="img" src="https://dummyimage.com/40x40/4caf50/ffffff&text=G" alt="Google Pay" sx={{ borderRadius: 1 }} />
                  </Tooltip>
                </Stack>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default BuyCredits;
