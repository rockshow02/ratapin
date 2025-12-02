// services/uploadService.js
import api from './api';

const uploadService = {
  // Upload single image
  uploadSingle: async (file, uploadType = 'temp') => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('uploadType', uploadType);

      const response = await api.post('/upload/single', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Upload multiple images
  uploadMultiple: async (files, uploadType = 'temp') => {
    try {
      const formData = new FormData();
      
      // Append each file
      Array.from(files).forEach((file) => {
        formData.append('images', file);
      });
      
      formData.append('uploadType', uploadType);

      const response = await api.post('/upload/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete image
  deleteImage: async (filename) => {
    try {
      const response = await api.delete('/upload', {
        data: { filename },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get list of uploaded images
  getList: async () => {
    try {
      const response = await api.get('/upload/list');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default uploadService;