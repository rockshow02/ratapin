// models/Content.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/Database');

const Content = sequelize.define('Content', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  section: {
    type: DataTypes.ENUM('home', 'about', 'contact', 'footer', 'header'),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Section is required' },
      isIn: {
        args: [['home', 'about', 'contact', 'footer', 'header']],
        msg: 'Invalid section type'
      }
    }
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  subtitle: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  content: {
    type: DataTypes.JSON, // Untuk data yang lebih kompleks
    allowNull: true,
    defaultValue: {}
  },
  images: {
    type: DataTypes.JSON, // Array of image URLs
    allowNull: true,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('draft', 'published'),
    defaultValue: 'draft',
    allowNull: false
  },
  publishedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  version: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'contents',
  timestamps: true,
  hooks: {
    // Set publishedAt ketika status berubah ke published
    beforeUpdate: async (content) => {
      if (content.changed('status') && content.status === 'published') {
        content.publishedAt = new Date();
        content.version += 1;
      }
    }
  }
});

module.exports = Content;