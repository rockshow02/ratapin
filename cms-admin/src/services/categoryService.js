// services/categoryService.js
import api from './api';

const categoryService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/categories', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getTree: async (activeOnly = false) => {
    try {
      const response = await api.get('/categories/tree', {
        params: { activeOnly }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  create: async (categoryData) => {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  update: async (id, categoryData) => {
    try {
      const response = await api.put(`/categories/${id}`, categoryData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  delete: async (id, force = false) => {
    try {
      const response = await api.delete(`/categories/${id}`, {
        params: { force }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default categoryService;