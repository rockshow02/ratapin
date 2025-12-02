// models/Category.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/Database');

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Category name is required' }
    }
  },
  slug: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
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
  // Hierarchical structure
  parentId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    },
    onDelete: 'SET NULL',
    comment: 'Parent category ID for hierarchical structure'
  },
  // Path for easy querying (e.g., "1/2/5" for nested categories)
  path: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: 'Full path of category IDs separated by /'
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Depth level in hierarchy (0 = root)'
  },
  // Display
  image: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: 'Category image/icon'
  },
  icon: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Icon class or name'
  },
  color: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Brand color for UI'
  },
  // SEO
  metaTitle: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  metaDescription: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  metaKeywords: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  // Status
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Show in featured categories section'
  },
  // Display order
  order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Display order within same level'
  },
  // Product count (denormalized for performance)
  productCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Cached count of products in this category'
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
  tableName: 'categories',
  timestamps: true,
  indexes: [
    {
      fields: ['slug'],
      unique: true
    },
    {
      fields: ['parentId']
    },
    {
      fields: ['path']
    },
    {
      fields: ['isActive']
    },
    {
      fields: ['order']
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
        const { Op } = require('sequelize'); // Import di sini juga
        await ProductVariant.update(
          { isDefault: false },
          { where: { 
            productId: variant.productId,
            id: { [Op.ne]: variant.id }
          } }
        );
      }
    }
  }
});

// Instance methods
Category.prototype.getAncestors = async function() {
  if (!this.path) return [];
  
  const ancestorIds = this.path.split('/').map(id => parseInt(id));
  return await Category.findAll({
    where: { id: ancestorIds },
    order: [['level', 'ASC']]
  });
};

Category.prototype.getChildren = async function(activeOnly = false) {
  const where = { parentId: this.id };
  if (activeOnly) {
    where.isActive = true;
  }
  
  return await Category.findAll({
    where,
    order: [['order', 'ASC'], ['name', 'ASC']]
  });
};

Category.prototype.getAllDescendants = async function() {
  const { Op } = require('sequelize');
  return await Category.findAll({
    where: {
      path: {
        [Op.like]: `%/${this.id}%`
      }
    },
    order: [['level', 'ASC'], ['order', 'ASC']]
  });
};

Category.prototype.hasChildren = async function() {
  const count = await Category.count({
    where: { parentId: this.id }
  });
  return count > 0;
};

// Class methods
Category.getRootCategories = async function(activeOnly = false) {
  const where = { parentId: null };
  if (activeOnly) {
    where.isActive = true;
  }
  
  return await Category.findAll({
    where,
    order: [['order', 'ASC'], ['name', 'ASC']]
  });
};

Category.getCategoryTree = async function(parentId = null, activeOnly = false) {
  const where = { parentId };
  if (activeOnly) {
    where.isActive = true;
  }
  
  const categories = await Category.findAll({
    where,
    order: [['order', 'ASC'], ['name', 'ASC']]
  });
  
  // Recursively get children
  for (const category of categories) {
    category.dataValues.children = await Category.getCategoryTree(category.id, activeOnly);
  }
  
  return categories;
};

module.exports = Category;