// services/variantService.js
import api from './api';

const variantService = {
  // Get all variants for a product
  getAll: async (productId) => {
    try {
      const response = await api.get(`/products/${productId}/variants`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get variant by ID
  getById: async (productId, variantId) => {
    try {
      const response = await api.get(`/products/${productId}/variants/${variantId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new variant
  create: async (productId, variantData) => {
    try {
      const response = await api.post(`/products/${productId}/variants`, variantData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update variant
  update: async (productId, variantId, variantData) => {
    try {
      const response = await api.put(`/products/${productId}/variants/${variantId}`, variantData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update stock
  updateStock: async (productId, variantId, stock, operation = 'set') => {
    try {
      const response = await api.patch(`/products/${productId}/variants/${variantId}/stock`, {
        stock,
        operation
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Set as default variant
  setDefault: async (productId, variantId) => {
    try {
      const response = await api.patch(`/products/${productId}/variants/${variantId}/set-default`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete variant
  delete: async (productId, variantId) => {
    try {
      const response = await api.delete(`/products/${productId}/variants/${variantId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Bulk update stock
  bulkUpdateStock: async (productId, updates) => {
    try {
      const response = await api.post(`/products/${productId}/variants/bulk-update-stock`, {
        updates
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default variantService;