// models/ProductVariant.js
const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../config/Database');

const ProductVariant = sequelize.define('ProductVariant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Variant name, e.g., "Red - Large"'
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
    comment: 'Unique SKU for this variant'
  },
  // Variant attributes (size, color, etc)
  attributes: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
    comment: 'Example: {"size": "L", "color": "Red", "material": "Cotton"}'
  },
  // Pricing
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Override price for this variant, null uses product base price'
  },
  compareAtPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Original price for discount display'
  },
  // Stock management
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Stock cannot be negative' }
    }
  },
  lowStockThreshold: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 10,
    comment: 'Alert when stock reaches this level'
  },
  // Images specific to this variant
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Images specific to this variant'
  },
  mainImage: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  // Weight & Dimensions (for shipping)
  weight: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Weight in kg'
  },
  dimensions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    comment: 'Example: {"length": 10, "width": 5, "height": 3} in cm'
  },
  // Status
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether this variant is available for sale'
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Mark as default variant to show first'
  },
  // Display order
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Display order in variant list'
  },
  // Tracking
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
  tableName: 'product_variants',
  timestamps: true,
  indexes: [
    {
      fields: ['productId']
    },
    {
      fields: ['sku'],
      unique: true,
      name: 'unique_sku_not_null'
    },
    {
      fields: ['isActive']
    }
  ],
  hooks: {
    // Ensure only one default variant per product
    beforeCreate: async (variant) => {
      if (variant.isDefault) {
        await ProductVariant.update(
          { isDefault: false },
          { where: { productId: variant.productId } }
        );
      }
    },
    beforeUpdate: async (variant) => {
      if (variant.changed('isDefault') && variant.isDefault) {
        await ProductVariant.update(
          { isDefault: false },
          { where: { 
            productId: variant.productId,
            id: { [DataTypes.Op.ne]: variant.id }
          } }
        );
      }
    }
  }
});

// Instance methods
ProductVariant.prototype.isLowStock = function() {
  return this.stock <= (this.lowStockThreshold || 10);
};

ProductVariant.prototype.isOutOfStock = function() {
  return this.stock <= 0;
};

ProductVariant.prototype.getDisplayPrice = function() {
  return this.price || this.Product?.price || 0;
};

module.exports = ProductVariant;