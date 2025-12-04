// server.js - Main Server File - FIXED UPLOAD MIDDLEWARE ORDER
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection, syncDatabase } = require('./config/Database');

// Load models (required for sync)
require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// =======================
// CORS
// =======================
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));

// =======================
// Middlewares
// =======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =======================
// Static Upload Folder
// =======================
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// =======================
// Routes
// =======================
app.use('/api/auth', require('./routes/Auth'));
app.use('/api/content', require('./routes/Content'));
app.use('/api/products', require('./routes/Products'));
app.use('/api/categories', require('./routes/Categories'));
app.use('/api/settings', require('./routes/Settings'));
app.use('/api/notifications', require('./routes/Notifications'));

app.use('/api/upload', require('./routes/Upload'));  // ✔ FIXED: only one upload route

// =======================
// Root
// =======================
app.get('/', (req, res) => {
  res.json({ message: 'RATAPIN CMS API is running!' });
});

// =======================
// 404 Handler
// =======================
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found',
      status: 404,
      path: req.path
    }
  });
});

// =======================
// Start Server
// =======================
const startServer = async () => {
  await testConnection();
  await syncDatabase({ alter: true });

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();
