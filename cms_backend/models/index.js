// models/index.js - COMPLETE VERSION
const User = require('./User');
const Content = require('./Content');
const Product = require('./Product');
const ProductVariant = require('./ProductVariant');
const Category = require('./Category');
const Settings = require('./Settings');
const Media = require('./Media');
const Notification = require('./Notification'); 

// User <-> Content Relations
User.hasMany(Content, {
  foreignKey: 'updatedBy',
  as: 'contents'
});
Content.belongsTo(User, {
  foreignKey: 'updatedBy',
  as: 'updater'
});

// User <-> Product Relations
User.hasMany(Product, {
  foreignKey: 'createdBy',
  as: 'createdProducts'
});
Product.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator'
});

User.hasMany(Product, {
  foreignKey: 'updatedBy',
  as: 'updatedProducts'
});
Product.belongsTo(User, {
  foreignKey: 'updatedBy',
  as: 'updater'
});

// Product <-> ProductVariant Relations
Product.hasMany(ProductVariant, {
  foreignKey: 'productId',
  as: 'variants',
  onDelete: 'CASCADE'
});
ProductVariant.belongsTo(Product, {
  foreignKey: 'productId',
  as: 'product'
});

// User <-> ProductVariant Relations
User.hasMany(ProductVariant, {
  foreignKey: 'createdBy',
  as: 'createdVariants'
});
ProductVariant.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator'
});

User.hasMany(ProductVariant, {
  foreignKey: 'updatedBy',
  as: 'updatedVariants'
});
ProductVariant.belongsTo(User, {
  foreignKey: 'updatedBy',
  as: 'updater'
});

// Category Self-Relations (Hierarchical)
Category.hasMany(Category, {
  foreignKey: 'parentId',
  as: 'children'
});
Category.belongsTo(Category, {
  foreignKey: 'parentId',
  as: 'parent'
});

// User <-> Category Relations
User.hasMany(Category, {
  foreignKey: 'createdBy',
  as: 'createdCategories'
});
Category.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator'
});

User.hasMany(Category, {
  foreignKey: 'updatedBy',
  as: 'updatedCategories'
});
Category.belongsTo(User, {
  foreignKey: 'updatedBy',
  as: 'updater'
});

// User <-> Settings Relations
User.hasMany(Settings, {
  foreignKey: 'updatedBy',
  as: 'updatedSettings'
});
Settings.belongsTo(User, {
  foreignKey: 'updatedBy',
  as: 'updater'
});

// User <-> Media Relations
User.hasMany(Media, {
  foreignKey: 'uploadedBy',
  as: 'uploadedMedia'
});
Media.belongsTo(User, {
  foreignKey: 'uploadedBy',
  as: 'uploader'
});

// Notification <-> Notification Relations
User.hasMany(Notification, {
  foreignKey: 'userId',
  as: 'notifications'
});
Notification.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

module.exports = {
  User,
  Content,
  Product,
  ProductVariant,
  Category,
  Settings,
  Media,
  Notification
};