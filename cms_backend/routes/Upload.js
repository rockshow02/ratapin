// routes/upload.js
const express = require('express');
const path = require('path');
const { upload, handleUploadError, deleteFile } = require('../middleware/Upload');
const { authenticateToken, authorizeRole } = require('../middleware/Auth');

const router = express.Router();

// POST /api/upload/single - Upload single image
router.post('/single', 
  authenticateToken,
  authorizeRole('admin', 'editor'),
  upload.single('image'),
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      // Get base URL
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      // Get upload type from request
      const uploadType = req.body.uploadType || 'temp';
      
      // Extract folder from file path
      const pathParts = req.file.path.split(path.sep);
      const uploadsIndex = pathParts.indexOf('uploads');
      const folderName = pathParts[uploadsIndex + 1]; // Get folder after 'uploads'
      
      // Construct file URL
      const fileUrl = `/uploads/${folderName}/${req.file.filename}`;
      
      console.log('Upload Info:', {
        uploadType,
        filePath: req.file.path,
        folderName,
        fileUrl,
        fullUrl: `${baseUrl}${fileUrl}`
      });

      res.json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          path: req.file.path,
          url: `${baseUrl}${fileUrl}`,
          relativePath: fileUrl
        }
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Upload failed',
        error: error.message
      });
    }
  }
);

// POST /api/upload/multiple - Upload multiple images (max 10)
router.post('/multiple',
  authenticateToken,
  authorizeRole('admin', 'editor'),
  upload.array('images', 10), // Max 10 files
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded'
        });
      }

      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      const files = req.files.map(file => {
        // Extract folder from file path
        const pathParts = file.path.split(path.sep);
        const uploadsIndex = pathParts.indexOf('uploads');
        const folderName = pathParts[uploadsIndex + 1];
        const fileUrl = `/uploads/${folderName}/${file.filename}`;
        
        return {
          filename: file.filename,
          originalName: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          path: file.path,
          url: `${baseUrl}${fileUrl}`,
          relativePath: fileUrl
        };
      });

      console.log('Multiple upload:', files.length, 'files');

      res.json({
        success: true,
        message: `${files.length} file(s) uploaded successfully`,
        data: files
      });
    } catch (error) {
      console.error('Multiple upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Upload failed',
        error: error.message
      });
    }
  }
);

// DELETE /api/upload - Delete image
router.delete('/',
  authenticateToken,
  authorizeRole('admin', 'editor'),
  async (req, res) => {
    try {
      const { filename } = req.body;

      if (!filename) {
        return res.status(400).json({
          success: false,
          message: 'Filename is required'
        });
      }

      // Security: prevent path traversal
      if (filename.includes('..')) {
        return res.status(400).json({
          success: false,
          message: 'Invalid filename'
        });
      }

      // Handle both formats: "folder/filename" or just "filename"
      let filepath;
      if (filename.includes('/')) {
        // New format: "temp/image.png"
        filepath = path.join('uploads', filename);
      } else {
        // Old format: "image.png" (assume temp folder)
        filepath = path.join('uploads', 'temp', filename);
      }

      const deleted = deleteFile(filepath);

      if (deleted) {
        res.json({
          success: true,
          message: 'File deleted successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'File not found'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Delete failed',
        error: error.message
      });
    }
  }
);

// GET /api/upload/list - List all uploaded images
router.get('/list',
  authenticateToken,
  authorizeRole('admin', 'editor'),
  async (req, res) => {
    try {
      const fs = require('fs');
      const uploadDir = 'uploads';
      
      // Get all subdirectories
      const subdirs = ['products', 'content', 'users', 'temp'];
      const allFiles = [];

      subdirs.forEach(subdir => {
        const dirPath = path.join(uploadDir, subdir);
        if (fs.existsSync(dirPath)) {
          const files = fs.readdirSync(dirPath);
          files.forEach(file => {
            const filePath = path.join(dirPath, file);
            const stats = fs.statSync(filePath);
            
            if (stats.isFile()) {
              const baseUrl = `${req.protocol}://${req.get('host')}`;
              allFiles.push({
                filename: file,
                folder: subdir,
                size: stats.size,
                createdAt: stats.birthtime,
                url: `${baseUrl}/uploads/${subdir}/${file}`,
                relativePath: `/uploads/${subdir}/${file}`
              });
            }
          });
        }
      });

      // Sort by creation date (newest first)
      allFiles.sort((a, b) => b.createdAt - a.createdAt);

      res.json({
        success: true,
        count: allFiles.length,
        data: allFiles
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to list files',
        error: error.message
      });
    }
  }
);

module.exports = router;