// routes/content.js - WITH RBAC
const express = require('express');
const { Content } = require('../models');
const { 
  authenticateToken, 
  canCreate, 
  canUpdate, 
  canDelete,
  authorizeRole 
} = require('../middleware/Auth');
const {
  parsePaginationParams,
  parseSortParams,
  buildPaginationResponse,
  parseSearchParams,
  buildSearchWhere,
  parseDateRangeParams
} = require('../utils/pagination');
const notificationHelpers = require('../utils/notificationHelper');

const router = express.Router();

// GET /api/content - Get all contents (ALL ROLES can read)
router.get('/', async (req, res) => {
  try {
    const { page, limit, offset } = parsePaginationParams(req.query);
    const order = parseSortParams(req.query, [['updatedAt', 'DESC']]);
    const { search, searchFields } = parseSearchParams(req.query, ['title', 'subtitle', 'description']);
    
    const whereClause = {};

    if (req.query.section) {
      whereClause.section = req.query.section;
    }

    if (req.query.status) {
      whereClause.status = req.query.status;
    } else if (!req.headers.authorization) {
      whereClause.status = 'published';
    }

    if (search) {
      Object.assign(whereClause, buildSearchWhere(search, searchFields));
    }

    Object.assign(whereClause, parseDateRangeParams(req.query));

    const result = await Content.findAndCountAll({
      where: whereClause,
      order,
      limit,
      offset,
      include: [{
        association: 'updater',
        attributes: ['id', 'name', 'email']
      }]
    });

    const response = buildPaginationResponse(
      result.rows || [], 
      result.count || 0, 
      page, 
      limit
    );
    
    res.json({ 
      success: true, 
      ...response 
    });

  } catch (error) {
    console.error('Get contents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get contents',
      error: error.message
    });
  }
});

// GET /api/content/:id - Get content by ID (ALL ROLES can read)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findByPk(id, {
      include: [{
        association: 'updater',
        attributes: ['id', 'name', 'email']
      }]
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get content',
      error: error.message
    });
  }
});

// GET /api/content/section/:section
router.get('/section/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const { status } = req.query;

    const whereClause = { section };
    
    if (!req.headers.authorization) {
      whereClause.status = 'published';
    } else if (status) {
      whereClause.status = status;
    }

    const content = await Content.findOne({
      where: whereClause,
      order: [['updatedAt', 'DESC']],
      include: [{
        association: 'updater',
        attributes: ['id', 'name', 'email']
      }]
    });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: `Content for section '${section}' not found`
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('Get content by section error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get content',
      error: error.message
    });
  }
});

// POST /api/content - Create new content (ADMIN & EDITOR only)
router.post('/', authenticateToken, canCreate('content'), async (req, res) => {
  try {
    const { section, title, subtitle, description, content, images, status } = req.body;

    if (!section) {
      return res.status(400).json({
        success: false,
        message: 'Section is required'
      });
    }

    const newContent = await Content.create({
      section,
      title,
      subtitle,
      description,
      content: content || {},
      images: images || [],
      status: status || 'draft',
      updatedBy: req.user.id
    });

    await notificationHelpers.contentCreated(
      newContent.id,
      title || section,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Content created successfully',
      data: newContent
    });
  } catch (error) {
    console.error('Create content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create content',
      error: error.message
    });
  }
});

// POST /api/content/:id/duplicate - Duplicate content (ADMIN & EDITOR only)
router.post('/:id/duplicate', authenticateToken, canCreate('content'), async (req, res) => {
  try {
    const { id } = req.params;

    const originalContent = await Content.findByPk(id);
    if (!originalContent) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    const duplicateData = {
      section: originalContent.section,
      title: `${originalContent.title} (Copy)`,
      subtitle: originalContent.subtitle,
      description: originalContent.description,
      content: originalContent.content,
      images: originalContent.images,
      status: 'draft',
      updatedBy: req.user.id,
      version: 1
    };

    const duplicateContent = await Content.create(duplicateData);

    await notificationHelpers.contentCreated(
      duplicateContent.id,
      duplicateData.title,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Content duplicated successfully',
      data: duplicateContent
    });
  } catch (error) {
    console.error('Duplicate content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to duplicate content',
      error: error.message
    });
  }
});

// PUT /api/content/:id - Update content (ADMIN & EDITOR only)
router.put('/:id', authenticateToken, canUpdate('content'), async (req, res) => {
  try {
    const { id } = req.params;
    const { section, title, subtitle, description, content, images, status } = req.body;

    const existingContent = await Content.findByPk(id);
    if (!existingContent) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    await existingContent.update({
      section: section || existingContent.section,
      title: title !== undefined ? title : existingContent.title,
      subtitle: subtitle !== undefined ? subtitle : existingContent.subtitle,
      description: description !== undefined ? description : existingContent.description,
      content: content !== undefined ? content : existingContent.content,
      images: images !== undefined ? images : existingContent.images,
      status: status || existingContent.status,
      updatedBy: req.user.id
    });

    await notificationHelpers.contentUpdated(
      existingContent.id,
      existingContent.title || existingContent.section,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Content updated successfully',
      data: existingContent
    });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update content',
      error: error.message
    });
  }
});

// PATCH /api/content/:id/publish - Publish content (ADMIN & EDITOR only)
router.patch('/:id/publish', authenticateToken, canUpdate('content'), async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findByPk(id);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    await content.update({
      status: 'published',
      updatedBy: req.user.id
    });

    await notificationHelpers.contentUpdated(
      content.id,
      `${content.title || content.section} (Published)`,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Content published successfully',
      data: content
    });
  } catch (error) {
    console.error('Publish content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish content',
      error: error.message
    });
  }
});

// PATCH /api/content/:id/unpublish - Unpublish content (ADMIN & EDITOR only)
router.patch('/:id/unpublish', authenticateToken, canUpdate('content'), async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findByPk(id);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    await content.update({
      status: 'draft',
      updatedBy: req.user.id
    });

    await notificationHelpers.contentUpdated(
      content.id,
      `${content.title || content.section} (Unpublished)`,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Content unpublished successfully',
      data: content
    });
  } catch (error) {
    console.error('Unpublish content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unpublish content',
      error: error.message
    });
  }
});

// POST /api/content/bulk-delete - Bulk delete contents (ADMIN only)
router.post('/bulk-delete', authenticateToken, canDelete('content'), async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    const deletedCount = await Content.destroy({
      where: { id: ids }
    });

    await notificationHelpers.contentBulkDeleted(deletedCount, req.user.id);

    res.json({
      success: true,
      message: `${deletedCount} content(s) deleted successfully`,
      deletedCount
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk delete contents',
      error: error.message
    });
  }
});

// POST /api/content/bulk-update-status - Bulk update status (ADMIN & EDITOR only)
router.post('/bulk-update-status', authenticateToken, canUpdate('content'), async (req, res) => {
  try {
    const { ids, status } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const [updatedCount] = await Content.update(
      { 
        status,
        updatedBy: req.user.id 
      },
      { where: { id: ids } }
    );

    await notificationHelpers.contentBulkStatusUpdated(updatedCount, status, req.user.id);

    res.json({
      success: true,
      message: `${updatedCount} content(s) updated successfully`,
      updatedCount
    });
  } catch (error) {
    console.error('Bulk update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk update contents',
      error: error.message
    });
  }
});

// DELETE /api/content/:id - Delete content (ADMIN & EDITOR only)
router.delete('/:id', authenticateToken, canDelete('content'), async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findByPk(id);
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    const contentTitle = content.title || content.section;
    await content.destroy();

    await notificationHelpers.contentDeleted(id, contentTitle, req.user.id);

    res.json({
      success: true,
      message: 'Content deleted successfully'
    });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete content',
      error: error.message
    });
  }
});

module.exports = router;