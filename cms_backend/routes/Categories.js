// routes/categories.js
const express = require('express');
const { Category } = require('../models');
const { authenticateToken, authorizeRole } = require('../middleware/Auth');

const router = express.Router();

// GET /api/categories - Get all categories (flat list)
router.get('/', async (req, res) => {
  try {
    const { activeOnly, parentId } = req.query;

    const whereClause = {};
    
    if (activeOnly === 'true') {
      whereClause.isActive = true;
    }

    if (parentId !== undefined) {
      whereClause.parentId = parentId === 'null' ? null : parseInt(parentId);
    }

    const categories = await Category.findAll({
      where: whereClause,
      order: [['level', 'ASC'], ['order', 'ASC'], ['name', 'ASC']],
      include: [
        {
          association: 'parent',
          attributes: ['id', 'name', 'slug']
        },
        {
          association: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          association: 'updater',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get categories',
      error: error.message
    });
  }
});

// GET /api/categories/tree - Get hierarchical category tree
router.get('/tree', async (req, res) => {
  try {
    const { activeOnly } = req.query;
    const tree = await Category.getCategoryTree(null, activeOnly === 'true');

    res.json({
      success: true,
      data: tree
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get category tree',
      error: error.message
    });
  }
});

// GET /api/categories/roots - Get root categories only
router.get('/roots', async (req, res) => {
  try {
    const { activeOnly } = req.query;
    const roots = await Category.getRootCategories(activeOnly === 'true');

    res.json({
      success: true,
      data: roots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get root categories',
      error: error.message
    });
  }
});

// GET /api/categories/:id - Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { includeAncestors, includeChildren } = req.query;

    const category = await Category.findByPk(id, {
      include: [
        {
          association: 'parent',
          attributes: ['id', 'name', 'slug']
        },
        {
          association: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          association: 'updater',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Include ancestors if requested
    if (includeAncestors === 'true') {
      category.dataValues.ancestors = await category.getAncestors();
    }

    // Include children if requested
    if (includeChildren === 'true') {
      category.dataValues.children = await category.getChildren();
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get category',
      error: error.message
    });
  }
});

// GET /api/categories/slug/:slug - Get category by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const category = await Category.findOne({
      where: { slug },
      include: [
        {
          association: 'parent',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get category',
      error: error.message
    });
  }
});

// GET /api/categories/:id/children - Get category children
router.get('/:id/children', async (req, res) => {
  try {
    const { id } = req.params;
    const { activeOnly } = req.query;

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const children = await category.getChildren(activeOnly === 'true');

    res.json({
      success: true,
      data: children
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get category children',
      error: error.message
    });
  }
});

// GET /api/categories/:id/descendants - Get all descendants
router.get('/:id/descendants', async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const descendants = await category.getAllDescendants();

    res.json({
      success: true,
      data: descendants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get descendants',
      error: error.message
    });
  }
});

// POST /api/categories - Create new category
router.post('/', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const {
      name, slug, description, parentId, image, icon, color,
      metaTitle, metaDescription, metaKeywords,
      isActive, isFeatured, order
    } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    // Check if parent exists
    if (parentId) {
      const parent = await Category.findByPk(parentId);
      if (!parent) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found'
        });
      }
    }

    const newCategory = await Category.create({
      name,
      slug: slug || null, // Let it auto-generate if empty
      description: description || null,
      parentId: parentId || null,
      image: image || null,
      icon: icon || null,
      color: color || null,
      metaTitle: metaTitle || null,
      metaDescription: metaDescription || null,
      metaKeywords: metaKeywords || null,
      isActive: isActive !== undefined ? isActive : true,
      isFeatured: isFeatured || false,
      order: order || 0,
      createdBy: req.user.id,
      updatedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory
    });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Slug already exists'
      });
    }
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: error.errors.map(e => e.message).join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
});

// PUT /api/categories/:id - Update category
router.put('/:id', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if trying to set itself as parent
    if (updateData.parentId && parseInt(updateData.parentId) === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: 'Category cannot be its own parent'
      });
    }

    // Check if new parent exists
    if (updateData.parentId) {
      const parent = await Category.findByPk(updateData.parentId);
      if (!parent) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found'
        });
      }

      // Check if new parent is a descendant (would create cycle)
      const descendants = await category.getAllDescendants();
      const descendantIds = descendants.map(d => d.id);
      if (descendantIds.includes(parseInt(updateData.parentId))) {
        return res.status(400).json({
          success: false,
          message: 'Cannot set a descendant as parent (would create cycle)'
        });
      }
    }

    updateData.updatedBy = req.user.id;
    await category.update(updateData);

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Slug already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    });
  }
});

// DELETE /api/categories/:id - Delete category
router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { force } = req.query; // Force delete even if has children

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if has children
    const hasChildren = await category.hasChildren();
    if (hasChildren && force !== 'true') {
      return res.status(400).json({
        success: false,
        message: 'Category has children. Use force=true to delete anyway (children will become root categories)'
      });
    }

    await category.destroy();

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
});

// POST /api/categories/bulk-delete - Bulk delete categories
router.post('/bulk-delete', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    const deletedCount = await Category.destroy({
      where: { id: ids }
    });

    res.json({
      success: true,
      message: `${deletedCount} categor${deletedCount === 1 ? 'y' : 'ies'} deleted successfully`,
      deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to bulk delete categories',
      error: error.message
    });
  }
});

module.exports = router;