// utils/notificationHelper.js - COMPLETE FINAL VERSION
const Notification = require('../models/Notification');

const createNotification = async ({ 
  type, 
  title, 
  message, 
  entityType, 
  entityId = null, 
  userId, 
  link 
}) => {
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
    // Don't throw - notification is not critical
  }
};

const notificationHelpers = {

  /* ============================
     CONTENT
  ============================ */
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

  contentDeleted: async (contentId, contentTitle, userId) => {
    await createNotification({
      type: 'content_deleted',
      title: 'Content Deleted',
      message: `Content "${contentTitle}" has been deleted`,
      entityType: 'content',
      entityId: contentId,
      userId,
      link: `/content`
    });
  },

  contentBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'content_deleted',
      title: 'Bulk Content Deletion',
      message: `${count} content(s) deleted`,
      entityType: 'content',
      userId,
      link: `/content`
    });
  },

  contentBulkStatusUpdated: async (count, status, userId) => {
    await createNotification({
      type: 'content_updated',
      title: 'Bulk Status Update',
      message: `${count} content(s) set to ${status}`,
      entityType: 'content',
      userId,
      link: `/content`
    });
  },

  /* ============================
     PRODUCT
  ============================ */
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

  productStatusChanged: async (productId, productName, status, userId) => {
    await createNotification({
      type: 'product_updated',
      title: `Product ${status === 'published' ? 'Published' : 'Unpublished'}`,
      message: `Product "${productName}" is now ${status}`,
      entityType: 'product',
      entityId: productId,
      userId,
      link: `/products/edit/${productId}`
    });
  },

  productStockUpdated: async (productId, productName, stock, userId) => {
    await createNotification({
      type: 'product_updated',
      title: 'Stock Updated',
      message: `Stock for "${productName}" updated to ${stock}`,
      entityType: 'product',
      entityId: productId,
      userId,
      link: `/products/edit/${productId}`
    });
  },

  productDeleted: async (productId, productName, userId) => {
    await createNotification({
      type: 'product_deleted',
      title: 'Product Deleted',
      message: `Product "${productName}" has been deleted`,
      entityType: 'product',
      entityId: productId,
      userId,
      link: `/products`
    });
  },

  productBulkUpdated: async (count, userId) => {
    await createNotification({
      type: 'product_updated',
      title: 'Bulk Update Performed',
      message: `${count} product(s) updated`,
      entityType: 'product',
      userId,
      link: `/products`
    });
  },

  productBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'product_deleted',
      title: 'Bulk Deletion Performed',
      message: `${count} product(s) deleted`,
      entityType: 'product',
      userId,
      link: `/products`
    });
  },

  /* ============================
     CATEGORY
  ============================ */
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

  categoryDeleted: async (categoryId, categoryName, userId) => {
    await createNotification({
      type: 'category_deleted',
      title: 'Category Deleted',
      message: `Category "${categoryName}" has been deleted`,
      entityType: 'category',
      entityId: categoryId,
      userId,
      link: `/categories`
    });
  },

  categoryBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'category_deleted',
      title: 'Bulk Category Delete',
      message: `${count} categor${count === 1 ? 'y' : 'ies'} deleted`,
      entityType: 'category',
      userId,
      link: `/categories`
    });
  },

  /* ============================
     MEDIA
  ============================ */
  mediaUploaded: async (filename, folder, userId) => {
    await createNotification({
      type: 'media_uploaded',
      title: 'Media Uploaded',
      message: `File "${filename}" uploaded to "${folder}"`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  mediaMultipleUploaded: async (files, userId) => {
    const count = Array.isArray(files) ? files.length : 0;
    await createNotification({
      type: 'media_uploaded',
      title: 'Multiple Media Uploaded',
      message: `${count} file(s) uploaded successfully`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  mediaDeleted: async (filename, folder, userId) => {
    await createNotification({
      type: 'media_deleted',
      title: 'Media Deleted',
      message: `File "${filename}" removed from "${folder}"`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  mediaBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'media_deleted',
      title: 'Bulk Media Deletion',
      message: `${count} media file(s) deleted`,
      entityType: 'media',
      userId,
      link: `/media`
    });
  },

  /* ============================
     USER
  ============================ */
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

  userDeleted: async (userName, userId) => {
    await createNotification({
      type: 'user_deleted',
      title: 'User Deleted',
      message: `User "${userName}" has been deleted`,
      entityType: 'user',
      userId,
      link: `/users`
    });
  },

  userBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'user_deleted',
      title: 'Bulk User Deletion',
      message: `${count} user(s) deleted`,
      entityType: 'user',
      userId,
      link: `/users`
    });
  },

  // Alias for consistency with Auth.js
  usersBulkDeleted: async (count, userId) => {
    await createNotification({
      type: 'user_deleted',
      title: 'Bulk User Deletion',
      message: `${count} user(s) deleted`,
      entityType: 'user',
      userId,
      link: `/users`
    });
  },

  // Password changed notification
  passwordChanged: async (userId) => {
    await createNotification({
      type: 'user_updated',
      title: 'Password Changed',
      message: 'Your password has been changed successfully',
      entityType: 'user',
      userId,
      link: `/profile`
    });
  },

  /* ============================
     SETTINGS
  ============================ */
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