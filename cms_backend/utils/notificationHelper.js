// utils/notificationHelper.js
const Notification = require('../models/Notification');

const createNotification = async ({ type, title, message, entityType, entityId, userId, link }) => {
  try {
    await Notification.create({
      type,
      title,
      message,
      entityType,
      entityId,
      userId,
      link,
      isRead: false
    });
  } catch (error) {
    console.error('Create notification error:', error);
    // Don't throw error, just log it - notification is not critical
  }
};

// Helper functions for different notification types
const notificationHelpers = {
  // Content notifications
  contentCreated: async (contentId, contentTitle, userId) => {
    await createNotification({
      type: 'content_created',
      title: 'New Content Created',
      message: `Content "${contentTitle}" has been created`,
      entityType: 'content',
      entityId: contentId,
      userId,
      link: `/content/edit/${contentId}`
    });
  },

  contentUpdated: async (contentId, contentTitle, userId) => {
    await createNotification({
      type: 'content_updated',
      title: 'Content Updated',
      message: `Content "${contentTitle}" has been updated`,
      entityType: 'content',
      entityId: contentId,
      userId,
      link: `/content/edit/${contentId}`
    });
  },

  // Product notifications
  productCreated: async (productId, productName, userId) => {
    await createNotification({
      type: 'product_created',
      title: 'New Product Created',
      message: `Product "${productName}" has been created`,
      entityType: 'product',
      entityId: productId,
      userId,
      link: `/products/edit/${productId}`
    });
  },

  productUpdated: async (productId, productName, userId) => {
    await createNotification({
      type: 'product_updated',
      title: 'Product Updated',
      message: `Product "${productName}" has been updated`,
      entityType: 'product',
      entityId: productId,
      userId,
      link: `/products/edit/${productId}`
    });
  },

  // Category notifications
  categoryCreated: async (categoryId, categoryName, userId) => {
    await createNotification({
      type: 'category_created',
      title: 'New Category Created',
      message: `Category "${categoryName}" has been created`,
      entityType: 'category',
      entityId: categoryId,
      userId,
      link: `/categories`
    });
  },

  categoryUpdated: async (categoryId, categoryName, userId) => {
    await createNotification({
      type: 'category_updated',
      title: 'Category Updated',
      message: `Category "${categoryName}" has been updated`,
      entityType: 'category',
      entityId: categoryId,
      userId,
      link: `/categories`
    });
  },

  // Media notifications
  mediaUploaded: async (filename, userId) => {
    await createNotification({
      type: 'media_uploaded',
      title: 'Media Uploaded',
      message: `File "${filename}" has been uploaded`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  mediaDeleted: async (filename, userId) => {
    await createNotification({
      type: 'media_deleted',
      title: 'Media Deleted',
      message: `File "${filename}" has been deleted`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  // User notifications
  userCreated: async (userName, userId) => {
    await createNotification({
      type: 'user_created',
      title: 'New User Created',
      message: `User "${userName}" has been created`,
      entityType: 'user',
      userId,
      link: `/users`
    });
  },

  userUpdated: async (userName, userId) => {
    await createNotification({
      type: 'user_updated',
      title: 'User Updated',
      message: `User "${userName}" has been updated`,
      entityType: 'user',
      userId,
      link: `/users`
    });
  },

  // Settings notifications
  settingsUpdated: async (section, userId) => {
    await createNotification({
      type: 'settings_updated',
      title: 'Settings Updated',
      message: `${section} settings have been updated`,
      entityType: 'settings',
      userId,
      link: `/settings`
    });
  }
};

module.exports = notificationHelpers;