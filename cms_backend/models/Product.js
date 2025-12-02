// models/Product.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/Database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Product name is required' }
    }
  },
  slug: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: 'Slug is required' },
      is: {
        args: /^[a-z0-9-]+$/,
        msg: 'Slug must be lowercase letters, numbers, and hyphens only'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  shortDescription: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Price must be positive' }
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  images: {
    type: DataTypes.JSON, // Array of image URLs
    allowNull: true,
    defaultValue: []
  },
  mainImage: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  specifications: {
    type: DataTypes.JSON, // Object dengan spec details
    allowNull: true,
    defaultValue: {}
  },
  features: {
    type: DataTypes.JSON, // Array of features
    allowNull: true,
    defaultValue: []
  },
  tags: {
    type: DataTypes.JSON, // Array of tags
    allowNull: true,
    defaultValue: []
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Stock cannot be negative' }
    }
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'archived'),
    defaultValue: 'draft',
    allowNull: false
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Untuk sorting produk'
  },
  publishedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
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
  tableName: 'products',
  timestamps: true,
  hooks: {
    // Auto generate slug dari name jika tidak ada
    beforeValidate: (product) => {
      if (!product.slug && product.name) {
        product.slug = product.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      }
    },
    // Set publishedAt ketika status berubah ke published
    beforeUpdate: (product) => {
      if (product.changed('status') && product.status === 'published' && !product.publishedAt) {
        product.publishedAt = new Date();
      }
    }
  }
});

module.exports = Product;