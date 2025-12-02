// services/contentService.js
import api from './api';

const contentService = {
  // Get all contents
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/content', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get content by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/content/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get content by section
  getBySection: async (section) => {
    try {
      const response = await api.get(`/content/section/${section}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new content
  create: async (contentData) => {
    try {
      const response = await api.post('/content', contentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update content
  update: async (id, contentData) => {
    try {
      const response = await api.put(`/content/${id}`, contentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Publish content
  publish: async (id) => {
    try {
      const response = await api.patch(`/content/${id}/publish`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Unpublish content
  unpublish: async (id) => {
    try {
      const response = await api.patch(`/content/${id}/unpublish`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete content
  delete: async (id) => {
    try {
      const response = await api.delete(`/content/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default contentService;