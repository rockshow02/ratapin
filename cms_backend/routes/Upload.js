// routes/Upload.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadRoot = path.join(__dirname, '../uploads');

// Ensure folder exists
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

// Multer temp storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tempDir = path.join(uploadRoot, 'temp');
    ensureDir(tempDir);
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});

const upload = multer({ storage });

// Move file safely
const moveFile = (source, dest) => {
  fs.copyFileSync(source, dest);
  fs.unlinkSync(source);
};

// =========================
// SINGLE UPLOAD
// =========================
router.post('/single', upload.single('image'), (req, res) => {
  const uploadType = req.query.type || 'temp';
  const finalFolder = path.join(uploadRoot, uploadType);
  ensureDir(finalFolder);

  const finalPath = path.join(finalFolder, req.file.filename);
  moveFile(req.file.path, finalPath);

  res.json({
    success: true,
    file: {
      filename: req.file.filename,
      url: `/uploads/${uploadType}/${req.file.filename}`,
      folder: uploadType
    }
  });
});

// =========================
// MULTIPLE UPLOAD
// =========================
router.post('/multiple', upload.array('images'), (req, res) => {
  const uploadType = req.query.type || 'temp';
  const finalFolder = path.join(uploadRoot, uploadType);
  ensureDir(finalFolder);

  const files = req.files.map(file => {
    const finalPath = path.join(finalFolder, file.filename);
    moveFile(file.path, finalPath);

    return {
      filename: file.filename,
      url: `/uploads/${uploadType}/${file.filename}`,
      folder: uploadType
    };
  });

  res.json({ success: true, files });
});

// =========================
// LIST ALL MEDIA
// =========================
router.get('/list', (req, res) => {
  try {
    const folders = fs.readdirSync(uploadRoot).filter(name =>
      fs.lstatSync(path.join(uploadRoot, name)).isDirectory()
    );

    let allFiles = [];

    folders.forEach(folder => {
      const folderPath = path.join(uploadRoot, folder);
      const files = fs.readdirSync(folderPath).map(filename => ({
        filename,
        folder,
        url: `/uploads/${folder}/${filename}`
      }));

      allFiles = [...allFiles, ...files];
    });

    res.json({ success: true, data: allFiles });

  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to list media' });
  }
});

// =========================
// DELETE ONE FILE
// =========================
router.delete('/', (req, res) => {
  const { filename, folder } = req.body;

  const targetPath = path.join(uploadRoot, folder, filename);
  if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);

  res.json({ success: true, message: 'File deleted' });
});

// =========================
// BULK DELETE
// =========================
router.post('/bulk-delete', (req, res) => {
  const { files } = req.body;

  files.forEach(f => {
    const targetPath = path.join(uploadRoot, f.folder, f.filename);
    if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
  });

  res.json({ success: true, message: 'Bulk delete success' });
});

module.exports = router;
