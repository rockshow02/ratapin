// services/userService.js - FINAL FIX
import api from './api';

const userService = {
  // Get current user profile
  getMe: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update own profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Change password - FIXED VERSION
  changePassword: async (currentPassword, newPassword) => {
    try {
      const response = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get all users (admin only)
  getAll: async () => {
    try {
      const response = await api.get('/auth/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user by ID (admin only)
  getById: async (id) => {
    try {
      const response = await api.get(`/auth/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create user (admin only)
  create: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update user (admin only)
  update: async (id, userData) => {
    try {
      const response = await api.put(`/auth/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete user (admin only)
  delete: async (id) => {
    try {
      const response = await api.delete(`/auth/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Bulk delete users (admin only)
  bulkDelete: async (ids) => {
    try {
      const response = await api.post('/auth/users/bulk-delete', { ids });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default userService;