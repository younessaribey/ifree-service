import React from 'react';
import { Box, Container, Typography, Link, Divider } from '@mui/material';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <Box component="footer" sx={{ mt: 'auto', py: 4, bgcolor: 'primary.dark', color: 'white' }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ mb: { xs: 2, md: 0 } }}>
            iCheck IMEI Service
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link href="#" color="inherit" underline="hover">
              Privacy Policy
            </Link>
            <Link href="#" color="inherit" underline="hover">
              Terms of Service
            </Link>
            <Link href="#" color="inherit" underline="hover">
              Contact
            </Link>
          </Box>
        </Box>
        
        <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.1)' }} />
        
        <Typography variant="body2" color="rgba(255,255,255,0.7)" align="center">
          &copy; {currentYear} iCheck IMEI Service. Using API Key: SPU-N8X-COC-TGX-HYC-0VB-6KR-TNM
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
