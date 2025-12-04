// services/uploadService.js - FIXED to match backend response
import api from './api';

const uploadService = {
  // Upload single image
  uploadSingle: async (file, uploadType = 'temp') => {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post(`/upload/single?type=${uploadType}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // FIXED → Return unified structure
      return {
        success: response.data.success,
        files: response.data.file ? [response.data.file] : [],
      };
    } catch (error) {
      console.error('❌ uploadSingle error:', error);
      throw error;
    }
  },

  // Upload multiple images
  uploadMultiple: async (files, uploadType = 'temp') => {
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('images', file);
      });

      const response = await api.post(`/upload/multiple?type=${uploadType}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // FIXED → backend returns { success, files: [] }
      return {
        success: response.data.success,
        files: response.data.files || [],
      };
    } catch (error) {
      console.error('❌ uploadMultiple error:', error);
      throw error;
    }
  },

  // Delete image
  deleteImage: async (filename, folder = 'temp') => {
    try {
      const response = await api.delete('/api/upload', {
        data: { filename, folder },
      });

      return response.data;
    } catch (error) {
      console.error('❌ deleteImage error:', error);
      throw error;
    }
  },

  // Get list of uploaded images
  getList: async () => {
    try {
      const response = await api.get('/api/upload/list');
      return response.data;
    } catch (error) {
      console.error('❌ list error:', error);
      throw error;
    }
  },
};

export default uploadService;
