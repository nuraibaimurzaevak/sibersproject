import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

/**
 * Authentication context for managing user state across the application
 * Provides login, register, logout functionality and role checking
 */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

   /**
   * Authenticate user with credentials
   */
  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data);
    return data;
  };

   /**
   * Register new user account
   */
  const register = async (userData) => {
    const data = await authService.register(userData);
    return data;
  };

  /**
   * Logout current user and clear session
   * Removes user data from local storage and state
   */
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  /**
   * Check if current user has specific role
   */

  const hasRole = (role) => {
    return user?.roles?.includes(role) || false;
  };

   /**
   * Context value containing auth state and methods
   */
  const value = {
    user,
    login,
    register,
    logout,
    hasRole,
    isAuthenticated: !!user,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

/**
 * Hook for accessing authentication context
 * Must be used within AuthProvider
 */

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};