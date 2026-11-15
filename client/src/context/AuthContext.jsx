import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check auth session on initial app load
  const checkAuth = useCallback(async () => {
    try {
      const data = await authAPI.getMe();
      if (data && data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // User Login
  const login = async (email, password) => {
    try {
      setLoading(true);
      const data = await authAPI.login({ email, password });
      if (data.token) {
        localStorage.setItem('jobmatch_token', data.token);
      }
      setUser(data.user);
      toast.success(data.message || 'Login successful!');
      return data;
    } catch (error) {
      toast.error(error.message || 'Invalid email or password credentials');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // User Registration
  const register = async (name, email, password) => {
    try {
      setLoading(true);
      const data = await authAPI.register({ name, email, password });
      if (data.token) {
        localStorage.setItem('jobmatch_token', data.token);
      }
      setUser(data.user);
      toast.success('Account registered successfully! Welcome to JobMatch AI.');
      return data;
    } catch (error) {
      toast.error(error.message || 'Registration failed.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // User Logout
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      // ignore
    } finally {
      localStorage.removeItem('jobmatch_token');
      setUser(null);
      toast.success('Logged out successfully.');
    }
  };

  // Update profile
  const updateUserProfile = async (profileData) => {
    try {
      const data = await userAPI.updateProfile(profileData);
      if (data.user) {
        setUser(prev => ({ ...prev, ...data.user }));
      }
      toast.success('Profile updated successfully!');
      return data;
    } catch (error) {
      toast.error(error.message || 'Failed to update profile.');
      throw error;
    }
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        updateUserProfile,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

