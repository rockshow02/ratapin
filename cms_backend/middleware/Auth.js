// middleware/Auth.js - ENHANCED WITH RBAC
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Middleware untuk verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    // Ambil token dari header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Cari user berdasarkan id dari token
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    // Attach user ke request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// Middleware untuk check role (admin, editor, viewer)
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`
      });
    }

    next();
  };
};

// Middleware khusus untuk admin only
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.'
    });
  }
  next();
};

// ===============================
// NEW RBAC FUNCTIONS
// ===============================

// Permission matrix definition
const PERMISSIONS = {
  admin: {
    content: ['create', 'read', 'update', 'delete'],
    product: ['create', 'read', 'update', 'delete'],
    category: ['create', 'read', 'update', 'delete'],
    media: ['create', 'read', 'update', 'delete'],
    user: ['create', 'read', 'update', 'delete'],
    settings: ['read', 'update'],
    notification: ['read', 'update', 'delete']
  },
  editor: {
    content: ['create', 'read', 'update', 'delete'],
    product: ['create', 'read', 'update', 'delete'],
    category: ['create', 'read', 'update', 'delete'],
    media: ['read'], // Editor can only view media
    user: ['read'], // Editor can only view users
    settings: ['read'], // Editor can only view settings
    notification: ['read', 'update', 'delete']
  },
  viewer: {
    content: ['read'],
    product: ['read'],
    category: ['read'],
    media: ['read'],
    user: ['read'],
    settings: ['read'],
    notification: ['read']
  }
};

// Generic permission checker
const checkPermission = (resource, action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { role } = req.user;

    // Get permissions for user role
    const rolePermissions = PERMISSIONS[role];
    
    if (!rolePermissions) {
      return res.status(403).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const resourcePermissions = rolePermissions[resource];
    
    if (!resourcePermissions || !resourcePermissions.includes(action)) {
      return res.status(403).json({
        success: false,
        message: `You do not have permission to ${action} ${resource}`
      });
    }

    next();
  };
};

// Shorthand permission middlewares
const canCreate = (resource) => checkPermission(resource, 'create');
const canRead = (resource) => checkPermission(resource, 'read');
const canUpdate = (resource) => checkPermission(resource, 'update');
const canDelete = (resource) => checkPermission(resource, 'delete');

// Middleware for Editor and Admin (can create/edit content)
const canEdit = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (!['admin', 'editor'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Editor or Admin access required'
    });
  }

  next();
};

module.exports = {
  // Original middleware
  authenticateToken,
  authorizeRole,
  adminOnly,
  
  // New RBAC middleware
  checkPermission,
  canCreate,
  canRead,
  canUpdate,
  canDelete,
  canEdit,
  
  // Export permissions for reference
  PERMISSIONS
};