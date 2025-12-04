// routes/products.js - ENHANCED VERSION
const express = require('express');
const { Product } = require('../models');
const { authenticateToken, authorizeRole } = require('../middleware/Auth');
const {
  parsePaginationParams,
  parseSortParams,
  buildPaginationResponse,
  parseSearchParams,
  buildSearchWhere,
  parseDateRangeParams
} = require('../utils/pagination');

const router = express.Router();
const notificationHelpers = require('../utils/notificationHelper');

// GET /api/products - Get all products with pagination & advanced filters
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePaginationParams(req.query);
    const order = parseSortParams(req.query, [['order', 'ASC'], ['createdAt', 'DESC']]);
    const { search, searchFields } = parseSearchParams(req.query, ['name', 'description', 'sku']);
    
    const whereClause = {};

    // Status filter
    if (req.query.status) {
      whereClause.status = req.query.status;
    } else if (!req.headers.authorization) {
      whereClause.status = 'published';
    }

    // Category filter
    if (req.query.category) {
      whereClause.category = req.query.category;
    }

    // Featured filter
    if (req.query.isFeatured !== undefined) {
      whereClause.isFeatured = req.query.isFeatured === 'true';
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      const { Op } = require('sequelize');
      whereClause.price = {};
      
      if (req.query.minPrice) {
        whereClause.price[Op.gte] = parseFloat(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        whereClause.price[Op.lte] = parseFloat(req.query.maxPrice);
      }
    }

    // Stock filter (in stock, low stock, out of stock)
    if (req.query.stockStatus) {
      const { Op } = require('sequelize');
      
      switch (req.query.stockStatus) {
        case 'in_stock':
          whereClause.stock = { [Op.gt]: 10 };
          break;
        case 'low_stock':
          whereClause.stock = { [Op.between]: [1, 10] };
          break;
        case 'out_of_stock':
          whereClause.stock = { [Op.lte]: 0 };
          break;
      }
    }

    // Search
    if (search) {
      Object.assign(whereClause, buildSearchWhere(search, searchFields));
    }

    // Date range
    Object.assign(whereClause, parseDateRangeParams(req.query));

    // Get total count
    const count = await Product.count({ where: whereClause });

    // Get paginated data
    const products = await Product.findAll({
      where: whereClause,
      order,
      limit,
      offset,
      include: [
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

    const response = buildPaginationResponse(products, count, page, limit);
    res.json({ success: true, ...response });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get products',
      error: error.message
    });
  }
});

// GET /api/products/stats - Get product statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { Op } = require('sequelize');
    
    const [
      totalProducts,
      publishedProducts,
      draftProducts,
      lowStockProducts,
      outOfStockProducts,
      featuredProducts
    ] = await Promise.all([
      Product.count(),
      Product.count({ where: { status: 'published' } }),
      Product.count({ where: { status: 'draft' } }),
      Product.count({ where: { stock: { [Op.between]: [1, 10] } } }),
      Product.count({ where: { stock: { [Op.lte]: 0 } } }),
      Product.count({ where: { isFeatured: true } })
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        publishedProducts,
        draftProducts,
        lowStockProducts,
        outOfStockProducts,
        featuredProducts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get product stats',
      error: error.message
    });
  }
});

// GET /api/products/categories - Get all unique categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.findAll({
      attributes: ['category'],
      group: ['category'],
      where: {
        category: {
          [require('sequelize').Op.ne]: null
        }
      },
      raw: true
    });

    const categoryList = categories.map(c => c.category).filter(Boolean);

    res.json({
      success: true,
      data: categoryList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get categories',
      error: error.message
    });
  }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [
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

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (!req.headers.authorization && product.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get product',
      error: error.message
    });
  }
});

// GET /api/products/slug/:slug - Get product by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const whereClause = { slug };
    
    if (!req.headers.authorization) {
      whereClause.status = 'published';
    }

    const product = await Product.findOne({
      where: whereClause,
      include: [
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

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get product',
      error: error.message
    });
  }
});

// POST /api/products - Create new product
router.post('/', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const {
      name, slug, description, shortDescription, price, category,
      images, mainImage, specifications, features, tags, stock,
      sku, status, isFeatured, order
    } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required'
      });
    }

    const newProduct = await Product.create({
      name,
      slug,
      description,
      shortDescription,
      price: price || 0,
      category,
      images: images || [],
      mainImage,
      specifications: specifications || {},
      features: features || [],
      tags: tags || [],
      stock: stock || 0,
      sku,
      status: status || 'draft',
      isFeatured: isFeatured || false,
      order: order || 0,
      createdBy: req.user.id,
      updatedBy: req.user.id
    });

    await notificationHelpers.productCreated(
      newProduct.id,
      newProduct.name,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Slug or SKU already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
});

// POST /api/products/:id/duplicate - Duplicate product
router.post('/:id/duplicate', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;

    const originalProduct = await Product.findByPk(id);
    if (!originalProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Create duplicate with modified name and slug
    const duplicateData = {
      name: `${originalProduct.name} (Copy)`,
      slug: `${originalProduct.slug}-copy-${Date.now()}`,
      description: originalProduct.description,
      shortDescription: originalProduct.shortDescription,
      price: originalProduct.price,
      category: originalProduct.category,
      images: originalProduct.images,
      mainImage: originalProduct.mainImage,
      specifications: originalProduct.specifications,
      features: originalProduct.features,
      tags: originalProduct.tags,
      stock: 0, // Reset stock
      sku: null, // SKU should be unique
      status: 'draft',
      isFeatured: false,
      order: originalProduct.order,
      createdBy: req.user.id,
      updatedBy: req.user.id
    };

    const duplicateProduct = await Product.create(duplicateData);

    await notificationHelpers.productCreated(
      duplicateProduct.id,
      duplicateProduct.name,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Product duplicated successfully',
      data: duplicateProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to duplicate product',
      error: error.message
    });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Add updatedBy
    updateData.updatedBy = req.user.id;

    await product.update(updateData);

    await notificationHelpers.productUpdated(
      product.id,
      product.name,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Slug or SKU already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
});

// PATCH /api/products/:id/publish - Publish product
router.patch('/:id/publish', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await product.update({
      status: 'published',
      updatedBy: req.user.id
    });

    await notificationHelpers.productStatusChanged(
      product.id,
      product.name,
      'published',
      req.user.id
    );

    res.json({
      success: true,
      message: 'Product published successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to publish product',
      error: error.message
    });
  }
});

// PATCH /api/products/:id/unpublish - Unpublish product
router.patch('/:id/unpublish', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await product.update({
      status: 'draft',
      updatedBy: req.user.id
    });

    await notificationHelpers.productStatusChanged(
      product.id,
      product.name,
      'draft',
      req.user.id
    );

    res.json({
      success: true,
      message: 'Product unpublished successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to unpublish product',
      error: error.message
    });
  }
});

// PATCH /api/products/:id/stock - Update stock
router.patch('/:id/stock', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, operation } = req.body; // operation: 'set', 'add', 'subtract'

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    let newStock = product.stock;

    switch (operation) {
      case 'set':
        newStock = parseInt(stock);
        break;
      case 'add':
        newStock += parseInt(stock);
        break;
      case 'subtract':
        newStock -= parseInt(stock);
        if (newStock < 0) newStock = 0;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid operation. Use: set, add, or subtract'
        });
    }

    await product.update({
      stock: newStock,
      updatedBy: req.user.id
    });

    await notificationHelpers.productStockUpdated(
      product.id,
      product.name,
      newStock,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update stock',
      error: error.message
    });
  }
});

// POST /api/products/bulk-delete - Bulk delete products
router.post('/bulk-delete', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    const deletedCount = await Product.destroy({
      where: { id: ids }
    });

    await notificationHelpers.productBulkDeleted(
      ids,
      req.user.id
    );

    res.json({
      success: true,
      message: `${deletedCount} product(s) deleted successfully`,
      deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to bulk delete products',
      error: error.message
    });
  }
});

// POST /api/products/bulk-update - Bulk update products
router.post('/bulk-update', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { ids, updates } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Updates object is required'
      });
    }

    // Add updatedBy
    updates.updatedBy = req.user.id;

    const [updatedCount] = await Product.update(
      updates,
      { where: { id: ids } }
    );

    await notificationHelpers.productBulkUpdated(
      ids,
      req.user.id
    );

    res.json({
      success: true,
      message: `${updatedCount} product(s) updated successfully`,
      updatedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to bulk update products',
      error: error.message
    });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await product.destroy();

    await notificationHelpers.productDeleted(
      product.id,
      product.name,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
});

module.exports = router;