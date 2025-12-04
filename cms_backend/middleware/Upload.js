// middleware/Upload.js - FIXED uploadType detection
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Buat folder uploads jika belum ada
const uploadDir = 'uploads';
const dirs = [
  uploadDir,
  `${uploadDir}/products`,
  `${uploadDir}/content`,
  `${uploadDir}/users`,
  `${uploadDir}/temp`
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Tentukan folder berdasarkan upload type
    let folder = 'temp'; // Default fallback
    
    const uploadType = req.body.uploadType;
    console.log('📁 Upload request - uploadType:', uploadType);
    
    // Support both singular and plural forms
    if (uploadType === 'product' || uploadType === 'products') {
      folder = 'products';
    } else if (uploadType === 'content') {
      folder = 'content';
    } else if (uploadType === 'user' || uploadType === 'users') {
      folder = 'users';
    }
    
    console.log('📁 Destination folder:', folder);
    
    const fullPath = `${uploadDir}/${folder}`;
    
    // Ensure folder exists
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log('📁 Created folder:', fullPath);
    }
    
    cb(null, fullPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    
    // Clean filename (remove special characters)
    const cleanName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
    
    const filename = cleanName + '-' + uniqueSuffix + ext;
    console.log('📝 Generated filename:', filename);
    
    cb(null, filename);
  }
});

// File filter - hanya terima image
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    console.log('✅ File accepted:', file.originalname);
    return cb(null, true);
  } else {
    console.log('❌ File rejected:', file.originalname);
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp, svg)'));
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Max 5MB per file
  }
});

// Middleware untuk handle error upload
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('❌ Multer error:', err);
    
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Max 5MB per file.'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  if (err) {
    console.error('❌ Upload error:', err);
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
};

// Helper function untuk delete file
const deleteFile = (filepath) => {
  try {
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      console.log('🗑️ File deleted:', filepath);
      return true;
    }
    console.warn('⚠️ File not found:', filepath);
    return false;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

// Helper function untuk delete multiple files
const deleteFiles = (filepaths) => {
  const results = [];
  filepaths.forEach(filepath => {
    results.push(deleteFile(filepath));
  });
  return results;
};

module.exports = {
  upload,
  handleUploadError,
  deleteFile,
  deleteFiles
};