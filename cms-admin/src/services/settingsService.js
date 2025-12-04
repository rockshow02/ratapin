// services/settingsService.js
import api from './api';

const settingsService = {
  // Get all settings
  getSettings: async () => {
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get admin settings (full)
  getAdminSettings: async () => {
    try {
      const response = await api.get('/settings/admin');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update all settings
  updateSettings: async (data) => {
    try {
      const response = await api.put('/settings', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update general settings
  updateGeneral: async (data) => {
    try {
      const response = await api.put('/settings/general', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update social media settings
  updateSocial: async (data) => {
    try {
      const response = await api.put('/settings/social', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update SEO settings
  updateSeo: async (data) => {
    try {
      const response = await api.put('/settings/seo', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update media settings
  updateMedia: async (data) => {
    try {
      const response = await api.put('/settings/media', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update system settings
  updateSystem: async (data) => {
    try {
      const response = await api.put('/settings/system', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generic update section
  updateSection: async (section, data) => {
    try {
      const response = await api.put(`/settings/${section}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Backup settings
  backupSettings: async () => {
    try {
      const response = await api.get('/settings/backup', {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Restore settings
  restoreSettings: async (data) => {
    try {
      const response = await api.post('/settings/restore', { data });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reset to default settings
  resetSettings: async () => {
    try {
      const response = await api.post('/settings/reset');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default settingsService;