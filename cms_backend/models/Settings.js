// models/Settings.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/Database').sequelize;

const Settings = sequelize.define('Settings', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  // General Settings (stored as JSON)
  general: {
    type: DataTypes.JSON,
    defaultValue: {
      siteName: 'RATAPIN CMS',
      siteDescription: '',
      contactEmail: '',
      phone: '',
      address: '',
      businessHours: '',
      logo: '',
      favicon: ''
    }
  },

  // Social Media Settings (stored as JSON)
  social: {
    type: DataTypes.JSON,
    defaultValue: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      whatsapp: '',
      shopee: '',
      tokopedia: ''
    }
  },

  // SEO Settings (stored as JSON)
  seo: {
    type: DataTypes.JSON,
    defaultValue: {
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      googleAnalyticsId: '',
      googleTagManagerId: '',
      facebookPixelId: ''
    }
  },

  // Media Settings (stored as JSON)
  media: {
    type: DataTypes.JSON,
    defaultValue: {
      maxUploadSize: 5242880, // 5MB in bytes
      allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      imageQuality: 80
    }
  },

  // System Settings (stored as JSON)
  system: {
    type: DataTypes.JSON,
    defaultValue: {
      maintenanceMode: false,
      maintenanceMessage: 'Site is under maintenance. Please check back later.'
    }
  },

  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'settings',
  timestamps: true
});

// Static method to get or create settings
Settings.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

// Static method to update settings
Settings.updateSettings = async function(data, userId) {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({ ...data, updatedBy: userId });
  } else {
    // Merge nested objects properly
    if (data.general) settings.general = { ...settings.general, ...data.general };
    if (data.social) settings.social = { ...settings.social, ...data.social };
    if (data.seo) settings.seo = { ...settings.seo, ...data.seo };
    if (data.media) settings.media = { ...settings.media, ...data.media };
    if (data.system) settings.system = { ...settings.system, ...data.system };
    
    settings.updatedBy = userId;
    await settings.save();
  }
  return settings;
};

module.exports = Settings;