// routes/Settings.js - WITH NOTIFICATIONS
const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { authenticateToken, adminOnly } = require('../middleware/Auth');
const notificationHelpers = require('../utils/notificationHelper');

// @route   GET /api/settings
// @desc    Get settings (public access for site info)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    
    const publicSettings = {
      general: settings.general,
      social: settings.social,
      seo: {
        metaTitle: settings.seo?.metaTitle,
        metaDescription: settings.seo?.metaDescription,
        metaKeywords: settings.seo?.metaKeywords
      }
    };

    res.json({
      success: true,
      data: req.user ? settings : publicSettings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings',
      error: error.message
    });
  }
});

// @route   GET /api/settings/admin
// @desc    Get all settings (for admin panel)
// @access  Private (Admin only)
router.get('/admin', authenticateToken, adminOnly, async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    
    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Get admin settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings
// @desc    Update settings
// @access  Private (Admin only)
router.put('/', authenticateToken, adminOnly, async (req, res) => {
  try {
    const updates = req.body;
    const settings = await Settings.updateSettings(updates, req.user.id);

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('General', req.user.id);

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings/general
// @desc    Update general settings only
// @access  Private (Admin only)
router.put('/general', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    settings.general = { ...settings.general, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('General', req.user.id);

    res.json({
      success: true,
      message: 'General settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update general settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update general settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings/social
// @desc    Update social media settings only
// @access  Private (Admin only)
router.put('/social', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    settings.social = { ...settings.social, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('Social Media', req.user.id);

    res.json({
      success: true,
      message: 'Social media settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update social settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update social settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings/seo
// @desc    Update SEO settings only
// @access  Private (Admin only)
router.put('/seo', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    settings.seo = { ...settings.seo, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('SEO', req.user.id);

    res.json({
      success: true,
      message: 'SEO settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update SEO settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update SEO settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings/media
// @desc    Update media settings only
// @access  Private (Admin only)
router.put('/media', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    settings.media = { ...settings.media, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('Media', req.user.id);

    res.json({
      success: true,
      message: 'Media settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update media settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update media settings',
      error: error.message
    });
  }
});

// @route   PUT /api/settings/system
// @desc    Update system settings only
// @access  Private (Admin only)
router.put('/system', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    settings.system = { ...settings.system, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('System', req.user.id);

    res.json({
      success: true,
      message: 'System settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update system settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update system settings',
      error: error.message
    });
  }
});

// @route   GET /api/settings/backup
// @desc    Download settings backup as JSON
// @access  Private (Admin only)
router.get('/backup', authenticateToken, adminOnly, async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    
    const backup = {
      timestamp: new Date().toISOString(),
      backupBy: req.user.email,
      data: {
        general: settings.general,
        social: settings.social,
        seo: settings.seo,
        media: settings.media,
        system: settings.system
      }
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=settings-backup-${Date.now()}.json`);
    
    res.json(backup);
  } catch (error) {
    console.error('Backup settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to backup settings',
      error: error.message
    });
  }
});

// @route   POST /api/settings/restore
// @desc    Restore settings from backup JSON
// @access  Private (Admin only)
router.post('/restore', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data) {
      return res.status(400).json({
        success: false,
        message: 'Backup data is required'
      });
    }

    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create({
        ...data,
        updatedBy: req.user.id
      });
    } else {
      if (data.general) settings.general = data.general;
      if (data.social) settings.social = data.social;
      if (data.seo) settings.seo = data.seo;
      if (data.media) settings.media = data.media;
      if (data.system) settings.system = data.system;
      settings.updatedBy = req.user.id;
      
      await settings.save();
    }

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('Settings Restored', req.user.id);

    res.json({
      success: true,
      message: 'Settings restored successfully',
      data: settings
    });
  } catch (error) {
    console.error('Restore settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to restore settings',
      error: error.message
    });
  }
});

// @route   POST /api/settings/reset
// @desc    Reset settings to default
// @access  Private (Admin only)
router.post('/reset', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    const defaultSettings = {
      general: {
        siteName: 'RATAPIN CMS',
        siteDescription: '',
        contactEmail: '',
        phone: '',
        address: '',
        businessHours: '',
        logo: '',
        favicon: ''
      },
      social: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: '',
        whatsapp: '',
        shopee: '',
        tokopedia: ''
      },
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        googleAnalyticsId: '',
        googleTagManagerId: '',
        facebookPixelId: ''
      },
      media: {
        maxUploadSize: 5242880,
        allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        imageQuality: 80
      },
      system: {
        maintenanceMode: false,
        maintenanceMessage: 'Site is under maintenance. Please check back later.'
      }
    };
    
    if (!settings) {
      settings = await Settings.create({
        ...defaultSettings,
        updatedBy: req.user.id
      });
    } else {
      settings.general = defaultSettings.general;
      settings.social = defaultSettings.social;
      settings.seo = defaultSettings.seo;
      settings.media = defaultSettings.media;
      settings.system = defaultSettings.system;
      settings.updatedBy = req.user.id;
      
      await settings.save();
    }

    // CREATE NOTIFICATION
    await notificationHelpers.settingsUpdated('Settings Reset to Default', req.user.id);

    res.json({
      success: true,
      message: 'Settings reset to default successfully',
      data: settings
    });
  } catch (error) {
    console.error('Reset settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset settings',
      error: error.message
    });
  }
});

module.exports = router;