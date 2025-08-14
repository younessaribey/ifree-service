import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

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
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  CircularProgress,
  Grid,
  Alert,
  Divider,
  InputAdornment
} from '@mui/material';

// Icons
import {
  Edit,
  DeleteOutline,
  PersonAdd,
  Person,
  Email,
  MonetizationOn,
  AddCircle,
  RemoveCircle,
  SupervisorAccount
} from '@mui/icons-material';

const UserManagement = () => {
  // States
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('edit'); // 'edit', 'add', 'delete'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    credits: 0
  });
  const [creditAdjustment, setCreditAdjustment] = useState(0);
  
  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);
  
  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/users');
      setUsers(res.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
      // Use sample data if API fails
      setUsers([
        { id: 1, name: 'Admin User', email: 'admin@test.com', role: 'admin', credits: 100 },
        { id: 2, name: 'Test User', email: 'user@test.com', role: 'user', credits: 50 },
        { id: 3, name: 'Jane Smith', email: 'jane@example.com', role: 'user', credits: 25 }
      ]);
    } finally {
      setLoading(false);
    }
  };
  
  // Open dialog for adding a new user
  const handleAddUser = () => {
    setDialogMode('add');
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user',
      credits: 10
    });
    setOpenDialog(true);
  };
  
  // Open dialog for editing a user
  const handleEditUser = (user) => {
    setDialogMode('edit');
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      credits: user.credits
    });
    setCreditAdjustment(0);
    setOpenDialog(true);
  };
  
  // Open dialog for deleting a user
  const handleDeleteUser = (user) => {
    setDialogMode('delete');
    setSelectedUser(user);
    setOpenDialog(true);
  };
  
  // Close dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };
  
  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  // Handle credit adjustment
  const handleCreditChange = (e) => {
    setCreditAdjustment(parseInt(e.target.value) || 0);
  };
  
  // Handle adding credits
  const handleAddCredits = () => {
    if (creditAdjustment <= 0) return;
    
    setFormData({
      ...formData,
      credits: formData.credits + creditAdjustment
    });
    
    setCreditAdjustment(0);
    toast.success(`Added ${creditAdjustment} credits`);
  };
  
  // Handle removing credits
  const handleRemoveCredits = () => {
    if (creditAdjustment <= 0) return;
    
    const newCredits = Math.max(0, formData.credits - creditAdjustment);
    setFormData({
      ...formData,
      credits: newCredits
    });
    
    setCreditAdjustment(0);
    toast.success(`Removed ${creditAdjustment} credits`);
  };
  
  // Save user form
  const handleSaveUser = async () => {
    try {
      setLoading(true);
      
      if (dialogMode === 'add') {
        // Create new user
        await axios.post('/api/users', formData);
        toast.success('User created successfully');
      } else if (dialogMode === 'edit') {
        // Update existing user
        await axios.put(`/api/users/${selectedUser.id}`, formData);
        toast.success('User updated successfully');
      }
      
      // Refresh users list
      fetchUsers();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving user:', error);
      toast.error(error.response?.data?.error || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };
  
  // Delete user
  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await axios.delete(`/api/users/${selectedUser.id}`);
      toast.success('User deleted successfully');
      fetchUsers();
      handleCloseDialog();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.error || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center' }}>
            <SupervisorAccount sx={{ mr: 1 }} />
            User Management
          </Typography>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<PersonAdd />}
            onClick={handleAddUser}
          >
            Add User
          </Button>
        </Box>
        
        <Paper elevation={3} sx={{ p: 3 }}>
          {loading && users.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Credits</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id || user._id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={user.role}
                          color={user.role === 'admin' ? 'secondary' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <MonetizationOn color="primary" fontSize="small" sx={{ mr: 0.5 }} />
                          {user.credits}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          color="primary"
                          onClick={() => handleEditUser(user)}
                          title="Edit User"
                        >
                          <Edit />
                        </IconButton>
                        
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteUser(user)}
                          title="Delete User"
                          disabled={user.role === 'admin'} // Prevent deleting admin users
                        >
                          <DeleteOutline />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
        
        {/* Add/Edit User Dialog */}
        <Dialog
          open={openDialog && (dialogMode === 'add' || dialogMode === 'edit')}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {dialogMode === 'add' ? 'Add New User' : 'Edit User'}
          </DialogTitle>
          <Divider />
          <DialogContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  name="name"
                  label="Full Name"
                  fullWidth
                  margin="normal"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person />
                      </InputAdornment>
                    )
                  }}
                />
                
                <TextField
                  name="email"
                  label="Email Address"
                  fullWidth
                  margin="normal"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={dialogMode === 'edit'}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email />
                      </InputAdornment>
                    )
                  }}
                />
                
                {dialogMode === 'add' && (
                  <TextField
                    name="password"
                    label="Password"
                    type="password"
                    fullWidth
                    margin="normal"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    helperText="Minimum 6 characters"
                  />
                )}
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    Credit Management
                  </Typography>
                  
                  <TextField
                    name="credits"
                    label="Total Credits"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={formData.credits}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <MonetizationOn />
                        </InputAdornment>
                      ),
                      inputProps: { min: 0 }
                    }}
                  />
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={6}>
                      <TextField
                        label="Adjustment Amount"
                        type="number"
                        fullWidth
                        value={creditAdjustment}
                        onChange={handleCreditChange}
                        InputProps={{
                          inputProps: { min: 0 }
                        }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          variant="outlined"
                          color="primary"
                          startIcon={<AddCircle />}
                          onClick={handleAddCredits}
                          disabled={creditAdjustment <= 0}
                        >
                          Add
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<RemoveCircle />}
                          onClick={handleRemoveCredits}
                          disabled={creditAdjustment <= 0}
                        >
                          Remove
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              onClick={handleSaveUser}
              variant="contained"
              color="primary"
              disabled={!formData.name || !formData.email || (dialogMode === 'add' && !formData.password)}
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Delete User Confirmation Dialog */}
        <Dialog
          open={openDialog && dialogMode === 'delete'}
          onClose={handleCloseDialog}
        >
          <DialogTitle>
            Delete User
          </DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              This action cannot be undone.
            </Alert>
            <Typography variant="body1">
              Are you sure you want to delete the user "{selectedUser?.name}"?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              color="error"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default UserManagement;
