// config/database.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

// Inisialisasi Sequelize dengan konfigurasi MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false, // Set true jika ingin lihat query SQL di console
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true, // Otomatis tambah createdAt & updatedAt
      underscored: false // Gunakan camelCase untuk nama kolom
    }
  }
);

// Test koneksi database
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Database connected successfully!');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error.message);
    process.exit(1);
  }
};

// Sync semua models dengan database
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true }); // alter: true akan update table structure
    console.log('✅ All models synchronized with database');
  } catch (error) {
    console.error('❌ Error syncing database:', error.message);
  }
};

module.exports = {
  sequelize,
  testConnection,
  syncDatabase
};