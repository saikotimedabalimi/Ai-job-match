import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authAPI,
  userAPI,
  storeTokens,
  clearStoredTokens,
  getStoredRefreshToken,
} from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activeSessions, setActiveSessions] = useState(1);
  const [loading, setLoading] = useState(true);

  // Check auth session on initial app load (auto-refreshes via apiRequest if access token expired)
  const checkAuth = useCallback(async () => {
    try {
      const data = await authAPI.getMe();
      if (data && data.success && data.user) {
        setUser(data.user);
        if (typeof data.activeSessions === 'number') {
          setActiveSessions(data.activeSessions);
        }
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

    const handleExpired = () => {
      clearStoredTokens();
      setUser(null);
    };

    window.addEventListener('jobmatch:auth-expired', handleExpired);
    return () => window.removeEventListener('jobmatch:auth-expired', handleExpired);
  }, [checkAuth]);

  // User Login
  const login = async (email, password) => {
    try {
      setLoading(true);
      const data = await authAPI.login({ email, password });
      storeTokens(data.accessToken || data.token, data.refreshToken);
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
      storeTokens(data.accessToken || data.token, data.refreshToken);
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

  // User Logout (revokes current refresh token)
  const logout = async () => {
    try {
      await authAPI.logout(getStoredRefreshToken());
    } catch (e) {
      // ignore network errors on logout
    } finally {
      clearStoredTokens();
      setUser(null);
      toast.success('Logged out successfully.');
    }
  };

  // Logout across all devices (revokes all user refresh tokens in MongoDB)
  const logoutAll = async () => {
    try {
      await authAPI.logoutAll();
    } catch (e) {
      // ignore errors
    } finally {
      clearStoredTokens();
      setUser(null);
      toast.success('Signed out from all devices.');
    }
  };

  // Update password securely via bcrypt & rotate JWT tokens
  const changePassword = async (currentPassword, newPassword) => {
    const data = await authAPI.changePassword({ currentPassword, newPassword });
    storeTokens(data.accessToken || data.token, data.refreshToken);
    if (data.user) {
      setUser(data.user);
    }
    toast.success(data.message || 'Password updated securely.');
    return data;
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
        activeSessions,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        logoutAll,
        changePassword,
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
