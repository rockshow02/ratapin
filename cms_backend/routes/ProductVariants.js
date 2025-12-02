// routes/productVariants.js
const express = require('express');
const { ProductVariant, Product } = require('../models');
const { authenticateToken, authorizeRole } = require('../middleware/Auth');

const router = express.Router();

// GET /api/products/:productId/variants - Get all variants for a product
router.get('/:productId/variants', async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const variants = await ProductVariant.findAll({
      where: { productId },
      order: [['isDefault', 'DESC'], ['order', 'ASC'], ['name', 'ASC']],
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

    res.json({
      success: true,
      data: variants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get variants',
      error: error.message
    });
  }
});

// GET /api/products/:productId/variants/:id - Get variant by ID
router.get('/:productId/variants/:id', async (req, res) => {
  try {
    const { productId, id } = req.params;

    const variant = await ProductVariant.findOne({
      where: { id, productId },
      include: [
        {
          association: 'product',
          attributes: ['id', 'name', 'slug', 'price', 'mainImage']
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

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variant not found'
      });
    }

    res.json({
      success: true,
      data: variant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get variant',
      error: error.message
    });
  }
});

// POST /api/products/:productId/variants - Create new variant
router.post('/:productId/variants', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { productId } = req.params;
    const {
      name, sku, attributes, price, compareAtPrice, stock,
      lowStockThreshold, images, mainImage, weight, dimensions,
      isActive, isDefault, order
    } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Variant name is required'
      });
    }

    const newVariant = await ProductVariant.create({
      productId,
      name,
      sku,
      attributes: attributes || {},
      price,
      compareAtPrice,
      stock: stock || 0,
      lowStockThreshold,
      images: images || [],
      mainImage,
      weight,
      dimensions: dimensions || {},
      isActive: isActive !== undefined ? isActive : true,
      isDefault: isDefault || false,
      order: order || 0,
      createdBy: req.user.id,
      updatedBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Variant created successfully',
      data: newVariant
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create variant',
      error: error.message
    });
  }
});

// PUT /api/products/:productId/variants/:id - Update variant
router.put('/:productId/variants/:id', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { productId, id } = req.params;
    const updateData = { ...req.body };

    const variant = await ProductVariant.findOne({
      where: { id, productId }
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variant not found'
      });
    }

    updateData.updatedBy = req.user.id;
    await variant.update(updateData);

    res.json({
      success: true,
      message: 'Variant updated successfully',
      data: variant
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'SKU already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to update variant',
      error: error.message
    });
  }
});

// PATCH /api/products/:productId/variants/:id/stock - Update stock
router.patch('/:productId/variants/:id/stock', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { productId, id } = req.params;
    const { stock, operation } = req.body; // operation: 'set', 'add', 'subtract'

    const variant = await ProductVariant.findOne({
      where: { id, productId }
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variant not found'
      });
    }

    let newStock = variant.stock;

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

    await variant.update({
      stock: newStock,
      updatedBy: req.user.id
    });

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: variant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update stock',
      error: error.message
    });
  }
});

// PATCH /api/products/:productId/variants/:id/set-default - Set as default variant
router.patch('/:productId/variants/:id/set-default', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { productId, id } = req.params;

    const variant = await ProductVariant.findOne({
      where: { id, productId }
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variant not found'
      });
    }

    await variant.update({
      isDefault: true,
      updatedBy: req.user.id
    });

    res.json({
      success: true,
      message: 'Default variant updated successfully',
      data: variant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to set default variant',
      error: error.message
    });
  }
});

// DELETE /api/products/:productId/variants/:id - Delete variant
router.delete('/:productId/variants/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { productId, id } = req.params;

    const variant = await ProductVariant.findOne({
      where: { id, productId }
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: 'Variant not found'
      });
    }

    await variant.destroy();

    res.json({
      success: true,
      message: 'Variant deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete variant',
      error: error.message
    });
  }
});

// POST /api/products/:productId/variants/bulk-update-stock - Bulk update stock
router.post('/:productId/variants/bulk-update-stock', authenticateToken, authorizeRole('admin', 'editor'), async (req, res) => {
  try {
    const { productId } = req.params;
    const { updates } = req.body; // Array of { id, stock, operation }

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Updates array is required'
      });
    }

    const results = [];

    for (const update of updates) {
      const variant = await ProductVariant.findOne({
        where: { id: update.id, productId }
      });

      if (variant) {
        let newStock = variant.stock;

        switch (update.operation) {
          case 'set':
            newStock = parseInt(update.stock);
            break;
          case 'add':
            newStock += parseInt(update.stock);
            break;
          case 'subtract':
            newStock -= parseInt(update.stock);
            if (newStock < 0) newStock = 0;
            break;
        }

        await variant.update({
          stock: newStock,
          updatedBy: req.user.id
        });

        results.push({ id: variant.id, success: true, newStock });
      } else {
        results.push({ id: update.id, success: false, error: 'Variant not found' });
      }
    }

    res.json({
      success: true,
      message: 'Bulk stock update completed',
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to bulk update stock',
      error: error.message
    });
  }
});

module.exports = router;