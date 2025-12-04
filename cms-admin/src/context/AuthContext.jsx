// context/AuthContext.jsx - FIXED VERSION
import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Permission matrix - matches backend
  const PERMISSIONS = {
    admin: {
      content: ['create', 'read', 'update', 'delete'],
      product: ['create', 'read', 'update', 'delete'],
      category: ['create', 'read', 'update', 'delete'],
      media: ['create', 'read', 'update', 'delete'],
      user: ['create', 'read', 'update', 'delete'],
      settings: ['read', 'update'],
      notification: ['read', 'update', 'delete']
    },
    editor: {
      content: ['create', 'read', 'update', 'delete'],
      product: ['create', 'read', 'update', 'delete'],
      category: ['create', 'read', 'update', 'delete'],
      media: ['read'],
      user: ['read'],
      settings: ['read'],
      notification: ['read', 'update', 'delete']
    },
    viewer: {
      content: ['read'],
      product: ['read'],
      category: ['read'],
      media: ['read'],
      user: ['read'],
      settings: ['read'],
      notification: ['read']
    }
  };

  // Check if user is logged in on mount
  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('token');
      const savedUser = authService.getUser();

      if (token && savedUser) {
        setUser(savedUser);
        setIsAuthenticated(true);
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      
      if (response.success) {
        setUser(response.data.user);
        setIsAuthenticated(true);
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  // Update user data
  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Refresh user data from server
  const refreshUser = async () => {
    try {
      const response = await userService.getMe();
      if (response.success) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  // Check if user has specific role
  const hasRole = (roles) => {
    if (!user) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  // Role checker functions
  const isAdmin = () => {
    return user && user.role === 'admin';
  };

  const isEditor = () => {
    return user && user.role === 'editor';
  };

  const isViewer = () => {
    return user && user.role === 'viewer';
  };

  const canEdit = () => {
    return user && ['admin', 'editor'].includes(user.role);
  };

  /**
   * Check if user has specific permission for a resource
   * @param {string} resource - content, product, category, media, user, settings, notification
   * @param {string} action - create, read, update, delete
   * @returns {boolean}
   */
  const hasPermission = (resource, action) => {
    if (!user || !user.role) return false;
    
    const rolePermissions = PERMISSIONS[user.role];
    if (!rolePermissions) return false;
    
    const resourcePermissions = rolePermissions[resource];
    if (!resourcePermissions) return false;
    
    return resourcePermissions.includes(action);
  };

  /**
   * Check if user can create resource
   */
  const canCreate = (resource) => {
    return hasPermission(resource, 'create');
  };

  /**
   * Check if user can read resource
   */
  const canRead = (resource) => {
    return hasPermission(resource, 'read');
  };

  /**
   * Check if user can update resource
   */
  const canUpdate = (resource) => {
    return hasPermission(resource, 'update');
  };

  /**
   * Check if user can delete resource
   */
  const canDelete = (resource) => {
    return hasPermission(resource, 'delete');
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    refreshUser,
    
    // Role checkers - RETURN FUNCTIONS, NOT CALLED
    hasRole,
    isAdmin,
    isEditor,
    isViewer,
    canEdit,
    
    // Permission checkers
    hasPermission,
    canCreate,
    canRead,
    canUpdate,
    canDelete,
    
    // Permissions matrix (for reference)
    PERMISSIONS
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};