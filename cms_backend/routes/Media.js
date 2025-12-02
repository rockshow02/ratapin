// routes/Media.js
const express = require('express');
const router = express.Router();
const Media = require('../models/Media');
const { authenticateToken } = require('../middleware/Auth');
const fs = require('fs').promises;
const path = require('path');

// @route   GET /api/media
// @desc    Get all media files
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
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
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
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

// @route   DELETE /api/media/:filename
// @desc    Delete media file
// @access  Private
router.delete('/:folder/:filename', authenticateToken, async (req, res) => {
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
// @access  Private
router.post('/bulk-delete', authenticateToken, async (req, res) => {
  try {
    const { files } = req.body; // Array of "folder/filename"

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
        
        // Validate
        if (!folder || !filename || filename.includes('..')) {
          results.failed.push({ file, reason: 'Invalid format' });
          continue;
        }

        const filePath = path.join(__dirname, '../uploads', folder, filename);

        // Delete file
        await fs.unlink(filePath);

        // Delete from database
        await Media.destroy({
          where: { filename, folder }
        });

        results.success.push(file);
      } catch (error) {
        results.failed.push({ file, reason: error.message });
      }
    }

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