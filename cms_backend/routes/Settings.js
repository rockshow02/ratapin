// routes/Settings.js - COMPLETE VERSION WITH NOTIFICATIONS
const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { authenticateToken, adminOnly } = require('../middleware/Auth');
const notificationHelpers = require('../utils/notificationHelper');

/**
 * =============================================================
 * GET PUBLIC & ADMIN SETTINGS
 * =============================================================
 */

// Public – only general + social + SEO basic fields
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

// Admin – full settings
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

/**
 * =============================================================
 * UPDATE MAIN SETTINGS
 * =============================================================
 */

// PUT /api/settings
router.put('/', authenticateToken, adminOnly, async (req, res) => {
  try {
    const updates = req.body;
    const settings = await Settings.updateSettings(updates, req.user.id);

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

/**
 * =============================================================
 * UPDATE EACH SETTINGS SECTION
 * =============================================================
 */

// Helper to find or create settings row
async function getOrCreateSettingRow() {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  return settings;
}

// GENERAL
router.put('/general', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

    settings.general = { ...settings.general, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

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

// SOCIAL
router.put('/social', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

    settings.social = { ...settings.social, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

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

// SEO
router.put('/seo', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

    settings.seo = { ...settings.seo, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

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

// MEDIA SETTINGS
router.put('/media', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

    settings.media = { ...settings.media, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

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

// SYSTEM SETTINGS
router.put('/system', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

    settings.system = { ...settings.system, ...req.body };
    settings.updatedBy = req.user.id;
    await settings.save();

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

/**
 * =============================================================
 * BACKUP, RESTORE, RESET SETTINGS
 * =============================================================
 */

// BACKUP SETTINGS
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

// RESTORE SETTINGS
router.post('/restore', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        message: 'Backup data is required'
      });
    }

    let settings = await getOrCreateSettingRow();

    if (data.general) settings.general = data.general;
    if (data.social) settings.social = data.social;
    if (data.seo) settings.seo = data.seo;
    if (data.media) settings.media = data.media;
    if (data.system) settings.system = data.system;

    settings.updatedBy = req.user.id;
    await settings.save();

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

// RESET DEFAULT SETTINGS
router.post('/reset', authenticateToken, adminOnly, async (req, res) => {
  try {
    let settings = await getOrCreateSettingRow();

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

    settings.general = defaultSettings.general;
    settings.social = defaultSettings.social;
    settings.seo = defaultSettings.seo;
    settings.media = defaultSettings.media;
    settings.system = defaultSettings.system;

    settings.updatedBy = req.user.id;
    await settings.save();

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
