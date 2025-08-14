import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import jwt_decode from 'jwt-decode';

// Create context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // State
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Configure axios defaults
  axios.defaults.baseURL = 'http://localhost:5003';
  
  // Add auth token to requests
  axios.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers['x-auth-token'] = token;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Load user on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          setLoading(false);
          return;
        }
        
        // Check if token is expired
        const decoded = jwt_decode(token);
        const currentTime = Date.now() / 1000;
        
        if (decoded.exp < currentTime) {
          // Token expired
          localStorage.removeItem('token');
          setIsAuthenticated(false);
          setUser(null);
          setLoading(false);
          return;
        }
        
        // Get user data
        const res = await axios.get('/api/auth/me');
        
        setUser(res.data.user);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Load user error:', error);
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    loadUser();
  }, []);
  
  // Register user
  const register = async (formData) => {
    try {
      const res = await axios.post('/api/auth/register', formData);
      
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      setIsAuthenticated(true);
      
      toast.success('Registration successful!');
      return res.data;
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed';
      toast.error(message);
      throw new Error(message);
    }
  };
  
  // Login user
  const login = async (formData) => {
    try {
      console.log('Login attempt with:', formData);
      
      const res = await axios.post('/api/auth/login', formData);
      
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      setIsAuthenticated(true);
      
      toast.success('Login successful!');
      return res.data;
    } catch (error) {
      console.error('Login error details:', {
        status: error.response?.status,
        data: error.response?.data,
        headers: error.response?.headers,
        validationErrors: error.response?.data?.errors
      });
      
      const message = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || 'Login failed';
      toast.error(message);
      throw new Error(message);
    }
  };
  
  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    toast.info('Logged out');
  };
  
  // Update user credits
  const updateCredits = (newCredits) => {
    if (user) {
      setUser({
        ...user,
        credits: newCredits
      });
    }
  };
  
  // Get user profile
  const getUserProfile = async () => {
    try {
      const res = await axios.get('/api/auth/me');
      setUser(res.data.user);
      return res.data.user;
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to get profile';
      toast.error(message);
      throw new Error(message);
    }
  };
  
  // Context value
  const value = {
    user,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
    updateCredits,
    getUserProfile
  };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
