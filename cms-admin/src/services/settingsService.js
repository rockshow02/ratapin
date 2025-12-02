// services/settingsService.js
import api from './api';

const settingsService = {
  // Get public settings (no auth required)
  getPublic: async () => {
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get all settings (will return full data if authenticated, public data if not)
  getAll: async () => {
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update all settings at once
  updateAll: async (settingsData) => {
    try {
      const response = await api.put('/settings', settingsData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update general settings only
  updateGeneral: async (generalData) => {
    try {
      const response = await api.put('/settings/general', generalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update social media settings only
  updateSocial: async (socialData) => {
    try {
      const response = await api.put('/settings/social', socialData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update SEO settings only
  updateSEO: async (seoData) => {
    try {
      const response = await api.put('/settings/seo', seoData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update media settings only
  updateMedia: async (mediaData) => {
    try {
      const response = await api.put('/settings/media', mediaData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update system settings only
  updateSystem: async (systemData) => {
    try {
      const response = await api.put('/settings/system', systemData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reset settings to default
  reset: async () => {
    try {
      const response = await api.post('/settings/reset');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Backup settings (download as JSON)
  backup: async () => {
    try {
      const response = await api.get('/settings/backup');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Restore settings from backup
  restore: async (backupData) => {
    try {
      const response = await api.post('/settings/restore', backupData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default settingsService;