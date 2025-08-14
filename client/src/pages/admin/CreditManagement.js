import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  CircularProgress,
  Tabs,
  Tab,
  Chip,
  Divider,
  InputAdornment
} from '@mui/material';
import {
  AddCircle,
  RemoveCircle,
  Search,
  Visibility,
  History
} from '@mui/icons-material';

const CreditManagement = () => {
  // States
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditNote, setCreditNote] = useState('');
  const [creditAction, setCreditAction] = useState('add'); // 'add' or 'remove'
  const [searchTerm, setSearchTerm] = useState('');
  const [viewTransactionsUser, setViewTransactionsUser] = useState(null);
  const [userTransactions, setUserTransactions] = useState([]);
  const [showTransactions, setShowTransactions] = useState(false);

  // Fetch users and transactions on component mount
  useEffect(() => {
    fetchUsers();
    fetchTransactions();
  }, []);

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/users', {
        headers: {
          'x-auth-token': token
        }
      });
      if (res.data && res.data.users) {
        setUsers(res.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/transactions', {
        headers: {
          'x-auth-token': token
        }
      });
      if (res.data && res.data.transactions) {
        setTransactions(res.data.transactions);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
      // Sample data for development if API fails
      setTransactions([
        {
          id: 1,
          userId: 1,
          amount: 50,
          credits: 50,
          transactionId: 'TX-123456',
          status: 'completed',
          note: 'Initial credits',
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions for a specific user
  const fetchUserTransactions = async (userId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/transactions/user/${userId}`, {
        headers: {
          'x-auth-token': token
        }
      });
      if (res.data && res.data.transactions) {
        setUserTransactions(res.data.transactions);
      }
      setViewTransactionsUser(users.find(user => user.id === userId));
      setShowTransactions(true);
    } catch (error) {
      console.error('Error fetching user transactions:', error);
      toast.error('Failed to load user transactions');
      // Sample data for development
      setUserTransactions([
        {
          id: 1,
          userId: userId,
          amount: 50,
          credits: 50,
          transactionId: 'TX-123456',
          status: 'completed',
          note: 'Initial credits',
          createdAt: new Date().toISOString()
        }
      ]);
      setViewTransactionsUser(users.find(user => user.id === userId));
      setShowTransactions(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Open dialog to adjust credits
  const handleAdjustCredits = (user, action) => {
    setSelectedUser(user);
    setCreditAction(action);
    setCreditAmount('');
    setCreditNote('');
    setOpenDialog(true);
  };

  // Handle credit adjustment
  const handleCreditSubmit = async () => {
    if (!creditAmount || isNaN(creditAmount) || parseFloat(creditAmount) <= 0) {
      toast.error('Please enter a valid credit amount');
      return;
    }

    try {
      const amount = parseFloat(creditAmount);
      const adjustment = creditAction === 'add' ? amount : -amount;
      
      // Update user credits through API
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/transactions/admin', {
        userId: selectedUser.id,
        amount: adjustment,
        note: creditNote || (creditAction === 'add' ? 'Admin added credits' : 'Admin removed credits')
      }, {
        headers: {
          'x-auth-token': token,
          'Content-Type': 'application/json'
        }
      });

      if (res.data && res.data.success) {
        toast.success(`Credits ${creditAction === 'add' ? 'added to' : 'removed from'} ${selectedUser.name}`);
        
        // Refresh users and transactions
        fetchUsers();
        fetchTransactions();
      } else {
        toast.error('Failed to adjust credits');
      }
    } catch (error) {
      console.error('Error adjusting credits:', error);
      toast.error(error.response?.data?.error || 'Failed to adjust credits');
    } finally {
      setOpenDialog(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="credit management tabs">
          <Tab label="Manage Credits" />
          <Tab label="Transaction History" />
        </Tabs>
      </Box>

      {/* Users List & Credit Management Tab */}
      {tabValue === 0 && (
        <>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Credit Management</Typography>
            <TextField
              placeholder="Search users..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell align="right">Current Credits</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={user.role} 
                          color={user.role === 'admin' ? 'secondary' : 'primary'} 
                          size="small" 
                        />
                      </TableCell>
                      <TableCell align="right">{user.credits}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => handleAdjustCredits(user, 'add')}
                          title="Add Credits"
                        >
                          <AddCircle />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleAdjustCredits(user, 'remove')}
                          title="Remove Credits"
                          disabled={user.credits <= 0}
                        >
                          <RemoveCircle />
                        </IconButton>
                        <IconButton
                          color="info"
                          onClick={() => fetchUserTransactions(user.id)}
                          title="View Transactions"
                        >
                          <History />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      {/* Transactions Tab */}
      {tabValue === 1 && (
        <>
          <Typography variant="h6" sx={{ mb: 3 }}>All Transactions</Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Transaction ID</TableCell>
                    <TableCell>User</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Resulting Credits</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Note</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((transaction) => {
                    const user = users.find(u => u.id === transaction.userId) || { name: 'Unknown' };
                    return (
                      <TableRow key={transaction.id}>
                        <TableCell>{transaction.transactionId}</TableCell>
                        <TableCell>{user.name}</TableCell>
                        <TableCell align="right" sx={{ 
                          color: transaction.amount >= 0 ? 'success.main' : 'error.main',
                          fontWeight: 'bold'
                        }}>
                          {transaction.amount >= 0 ? '+' : ''}{transaction.amount}
                        </TableCell>
                        <TableCell align="right">{transaction.credits}</TableCell>
                        <TableCell>
                          <Chip 
                            label={transaction.status} 
                            color={transaction.status === 'completed' ? 'success' : 'warning'} 
                            size="small" 
                          />
                        </TableCell>
                        <TableCell>{transaction.note || '-'}</TableCell>
                        <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}

      {/* Credit Adjustment Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {creditAction === 'add' ? 'Add Credits' : 'Remove Credits'} - {selectedUser?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ my: 2 }}>
            <Typography variant="body2" gutterBottom>
              Current Credits: <b>{selectedUser?.credits || 0}</b>
            </Typography>
            <TextField
              label="Amount"
              type="number"
              fullWidth
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">Credits</InputAdornment>,
              }}
              sx={{ mt: 2 }}
            />
            <TextField
              label="Note (Optional)"
              fullWidth
              value={creditNote}
              onChange={(e) => setCreditNote(e.target.value)}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleCreditSubmit} 
            variant="contained" 
            color={creditAction === 'add' ? 'primary' : 'error'}
          >
            {creditAction === 'add' ? 'Add Credits' : 'Remove Credits'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* User Transactions Dialog */}
      <Dialog
        open={showTransactions}
        onClose={() => setShowTransactions(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Transaction History - {viewTransactionsUser?.name}
        </DialogTitle>
        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Typography variant="body2" gutterBottom>
                Current Credits: <b>{viewTransactionsUser?.credits || 0}</b>
              </Typography>
              <Divider sx={{ my: 2 }} />
              {userTransactions.length === 0 ? (
                <Typography variant="body1" align="center" sx={{ py: 3 }}>
                  No transactions found for this user.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Transaction ID</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell align="right">Balance</TableCell>
                        <TableCell>Note</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {userTransactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>{transaction.transactionId}</TableCell>
                          <TableCell align="right" sx={{ 
                            color: transaction.amount >= 0 ? 'success.main' : 'error.main',
                            fontWeight: 'bold'
                          }}>
                            {transaction.amount >= 0 ? '+' : ''}{transaction.amount}
                          </TableCell>
                          <TableCell align="right">{transaction.credits}</TableCell>
                          <TableCell>{transaction.note || '-'}</TableCell>
                          <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowTransactions(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreditManagement;
