import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Button, Paper } from '@mui/material';
import { Home, Search } from '@mui/icons-material';

const NotFound = () => {
  return (
    <Container maxWidth="md">
      <Box sx={{ 
        py: 10, 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center' 
      }}>
        <Paper 
          elevation={3} 
          sx={{ 
            p: 5, 
            borderRadius: 2, 
            width: '100%',
            maxWidth: 600
          }}
        >
          <Typography 
            variant="h1" 
            color="primary" 
            sx={{ 
              fontSize: '8rem', 
              fontWeight: 700,
              mb: 2,
              lineHeight: 1
            }}
          >
            404
          </Typography>
          
          <Typography 
            variant="h4" 
            gutterBottom 
            sx={{ fontWeight: 600 }}
          >
            Page Not Found
          </Typography>
          
          <Typography 
            variant="body1" 
            color="text.secondary" 
            paragraph
            sx={{ mb: 4 }}
          >
            The page you are looking for might have been removed, had its name changed, 
            or is temporarily unavailable.
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center',
            gap: 2,
            flexWrap: 'wrap'
          }}>
            <Button 
              component={RouterLink} 
              to="/" 
              variant="contained" 
              startIcon={<Home />}
            >
              Back to Home
            </Button>
            
            <Button 
              component={RouterLink} 
              to="/imei-check" 
              variant="outlined"
              startIcon={<Search />}
            >
              Check IMEI
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default NotFound;
