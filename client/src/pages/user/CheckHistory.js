import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

// MUI Components
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment
} from '@mui/material';

// Icons
import {
  Search,
  Visibility,
  History as HistoryIcon,
  CheckCircle,
  Error as ErrorIcon,
  CalendarToday
} from '@mui/icons-material';

const CheckHistory = () => {
  const { user } = useAuth();
  
  // States
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch IMEI check history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get('/api/imei/history');
        setChecks(res.data.checks || []);
      } catch (error) {
        console.error('Error fetching check history:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHistory();
  }, []);
  
  // Handle dialog open/close
  const handleOpenDialog = (check) => {
    setSelectedCheck(check);
    setOpenDialog(true);
  };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };
  
  // Filter checks based on search term
  const filteredChecks = checks.filter(check => 
    check.imei.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (check.result && check.result.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // If no real checks, use sample data
  const displayChecks = filteredChecks.length > 0 ? filteredChecks : [
    {
      id: 1,
      imei: '359123456789012',
      serviceId: 0,
      result: 'Clean - This is a test check',
      details: {
        model: 'iPhone 13 Pro',
        serialNumber: 'ABCD1234EFGH',
        activationStatus: 'Clean',
        purchaseDate: '2023-01-01'
      },
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      imei: '359987654321098',
      serviceId: 131,
      result: 'Clean - iCloud Lock Status Check',
      details: {
        model: 'iPhone 12',
        serialNumber: 'WXYZ9876ABCD',
        icloudStatus: 'Clean',
        lockStatus: 'Unlocked',
        activationStatus: 'Clean'
      },
      createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
    }
  ];
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700, display: 'flex', alignItems: 'center' }}>
          <HistoryIcon sx={{ mr: 1 }} />
          IMEI Check History
        </Typography>
        
        <Typography variant="body1" paragraph color="text.secondary">
          View the history of all your IMEI checks and their results
        </Typography>
        
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search by IMEI or result..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              )
            }}
            sx={{ mb: 3 }}
          />
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : displayChecks.length === 0 ? (
            <Alert severity="info">
              No IMEI checks found. Try checking an IMEI first.
            </Alert>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>IMEI</TableCell>
                    <TableCell>Service</TableCell>
                    <TableCell>Result</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {displayChecks.map((check) => (
                    <TableRow key={check.id || check._id}>
                      <TableCell component="th" scope="row" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {check.imei}
                      </TableCell>
                      <TableCell>
                        {check.serviceId === 0 ? 'Test Service' :
                         check.serviceId === 131 ? 'iCloud Lock Status' :
                         check.serviceId === 2 ? 'Device Details' :
                         check.serviceId === 3 ? 'Premium Check' :
                         `Service ${check.serviceId}`}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={check.result ? (check.result.includes('Clean') ? 'Clean' : 'Locked') : 'Completed'}
                          color={check.result && check.result.includes('Clean') ? 'success' : 'error'}
                          size="small"
                          icon={check.result && check.result.includes('Clean') ? <CheckCircle /> : <ErrorIcon />}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(check.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenDialog(check)}
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
        
        {/* Details Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
        >
          {selectedCheck && (
            <>
              <DialogTitle>
                IMEI Check Details
                <Typography variant="subtitle2" color="text.secondary">
                  {selectedCheck.imei}
                </Typography>
              </DialogTitle>
              <Divider />
              <DialogContent>
                <Box sx={{ mb: 3 }}>
                  <Chip
                    label={selectedCheck.result ? (selectedCheck.result.includes('Clean') ? 'Clean' : 'Locked') : 'Completed'}
                    color={selectedCheck.result && selectedCheck.result.includes('Clean') ? 'success' : 'error'}
                    icon={selectedCheck.result && selectedCheck.result.includes('Clean') ? <CheckCircle /> : <ErrorIcon />}
                  />
                  <Typography variant="body1" sx={{ mt: 2 }}>
                    {selectedCheck.result || 'No result message available'}
                  </Typography>
                </Box>
                
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarToday fontSize="small" sx={{ mr: 1 }} />
                  {new Date(selectedCheck.createdAt).toLocaleString()}
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="h6" gutterBottom>
                  Device Information
                </Typography>
                
                {selectedCheck.details ? (
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableBody>
                        {Object.entries(selectedCheck.details).map(([key, value]) => (
                          <TableRow key={key}>
                            <TableCell component="th" scope="row" sx={{ fontWeight: 600, width: '30%' }}>
                              {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                            </TableCell>
                            <TableCell>
                              {value?.toString() || 'N/A'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Alert severity="info">
                    No detailed information available for this check.
                  </Alert>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseDialog}>Close</Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Container>
  );
};

export default CheckHistory;
