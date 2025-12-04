// models/Media.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/Database').sequelize;

const Media = sequelize.define('Media', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  filename: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  originalName: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  path: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  folder: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: 'temp'
  },
  mimeType: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  size: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0
  },
  uploadedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
}, {
  tableName: 'media',
  timestamps: true,
  indexes: [] // ⬅ added to prevent auto indexing
});

module.exports = Media;
