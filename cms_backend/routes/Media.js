// routes/Media.js - WITH RBAC
const express = require('express');
const router = express.Router();
const Media = require('../models/Media');
const { authenticateToken, canRead, canDelete } = require('../middleware/Auth');
const fs = require('fs').promises;
const path = require('path');
const notificationHelpers = require('../utils/notificationHelper');

// ======================================
// READ ROUTES (ALL AUTHENTICATED ROLES)
// ======================================

// @route   GET /api/media
// @desc    Get all media files
// @access  All authenticated users
router.get('/', authenticateToken, canRead('media'), async (req, res) => {
  try {
    const media = await Media.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: media
    });
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch media files',
      error: error.message
    });
  }
});

// @route   GET /api/media/:id
// @desc    Get single media file
// @access  All authenticated users
router.get('/:id', authenticateToken, canRead('media'), async (req, res) => {
  try {
    const media = await Media.findByPk(req.params.id);

    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media file not found'
      });
    }

    res.json({
      success: true,
      data: media
    });
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch media file',
      error: error.message
    });
  }
});

// ======================================
// DELETE ROUTES (ADMIN ONLY)
// ======================================

// @route   DELETE /api/media/:folder/:filename
// @desc    Delete media file
// @access  Admin only
router.delete('/:folder/:filename', authenticateToken, canDelete('media'), async (req, res) => {
  try {
    const { folder, filename } = req.params;

    // Validate filename (prevent path traversal)
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid filename'
      });
    }

    // Validate folder
    const allowedFolders = ['temp', 'products', 'content', 'users', 'settings'];
    if (!allowedFolders.includes(folder)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid folder'
      });
    }

    // Build file path
    const filePath = path.join(__dirname, '../uploads', folder, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (err) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Delete file from filesystem
    await fs.unlink(filePath);

    // Delete from database if exists
    await Media.destroy({
      where: {
        filename: filename,
        folder: folder
      }
    });

    await notificationHelpers.mediaDeleted(
      filename,
      folder,
      req.user.id
    );

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
});

// @route   POST /api/media/bulk-delete
// @desc    Delete multiple media files
// @access  Admin only
router.post('/bulk-delete', authenticateToken, canDelete('media'), async (req, res) => {
  try {
    const { files } = req.body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files specified'
      });
    }

    const results = {
      success: [],
      failed: []
    };

    for (const file of files) {
      try {
        const [folder, filename] = file.split('/');
        
        if (!folder || !filename || filename.includes('..')) {
          results.failed.push({ file, reason: 'Invalid format' });
          continue;
        }

        const filePath = path.join(__dirname, '../uploads', folder, filename);

        await fs.unlink(filePath);

        await Media.destroy({
          where: { filename, folder }
        });

        results.success.push(file);
      } catch (error) {
        results.failed.push({ file, reason: error.message });
      }
    }

    await notificationHelpers.mediaBulkDeleted(
      results.success.length,
      req.user.id
    );

    res.json({
      success: true,
      message: `${results.success.length} file(s) deleted successfully`,
      data: results
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete files',
      error: error.message
    });
  }
});

module.exports = router;