// routes/Notifications.js
const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { User } = require('../models');
const { authenticateToken } = require('../middleware/Auth');

// =====================================================================
// GET /api/notifications  → list notifications
// =====================================================================
router.get('/', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit || 20);
    const unreadOnly = req.query.unreadOnly === 'true';

    const whereClause = { userId: req.user.id };
    if (unreadOnly) whereClause.isRead = false;

    const notifications = await Notification.findAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']],
      limit
    });

    const unreadCount = await Notification.count({
      where: { isRead: false, userId: req.user.id }
    });

    res.json({
      success: true,
      data: notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
});

// =====================================================================
// GET /api/notifications/unread-count
// =====================================================================
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const count = await Notification.count({
      where: { isRead: false, userId: req.user.id }
    });

    res.json({ success: true, count });
  } catch (error) {
    console.error('Unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message
    });
  }
});

// =====================================================================
// PATCH /api/notifications/mark-all-read (⚠ harus sebelum /:id)
// =====================================================================
router.patch('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    const [updatedCount] = await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { isRead: false, userId: req.user.id } }
    );

    res.json({
      success: true,
      message: `${updatedCount} notification(s) marked as read`,
      updatedCount
    });
  } catch (error) {
    console.error('Mark-all-read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: error.message
    });
  }
});

// =====================================================================
// DELETE /api/notifications/clear-all (⚠ harus sebelum /:id)
// =====================================================================
router.delete('/clear-all', authenticateToken, async (req, res) => {
  try {
    const deletedCount = await Notification.destroy({
      where: { isRead: true, userId: req.user.id }
    });

    res.json({
      success: true,
      message: `${deletedCount} notification(s) cleared`,
      deletedCount
    });
  } catch (error) {
    console.error('Clear all error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear notifications',
      error: error.message
    });
  }
});

// =====================================================================
// PATCH /api/notifications/:id/read → mark single read
// =====================================================================
router.patch('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Pastikan ID numeric
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID'
      });
    }

    const notification = await Notification.findOne({
      where: { id, userId: req.user.id }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.update({ isRead: true, readAt: new Date() });

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark as read',
      error: error.message
    });
  }
});

// =====================================================================
// DELETE /api/notifications/:id → delete single
// =====================================================================
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID'
      });
    }

    const notification = await Notification.findOne({
      where: { id, userId: req.user.id }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await notification.destroy();

    res.json({
      success: true,
      message: 'Notification deleted'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
});

module.exports = router;
