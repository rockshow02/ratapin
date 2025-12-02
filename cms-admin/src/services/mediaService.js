// services/mediaService.js
import api from './api';

const mediaService = {
  // Get all media files
  getAll: async () => {
    try {
      const response = await api.get('/media');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get single media file
  getById: async (id) => {
    try {
      const response = await api.get(`/media/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete single media file
  delete: async (folder, filename) => {
    try {
      const response = await api.delete(`/media/${folder}/${filename}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Bulk delete media files
  bulkDelete: async (files) => {
    try {
      const response = await api.post('/media/bulk-delete', { files });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default mediaService;