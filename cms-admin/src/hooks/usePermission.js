// hooks/usePermission.js - CUSTOM PERMISSION HOOK
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook untuk check user permissions
 * Usage:
 * const { canCreate, canUpdate, canDelete, hasPermission } = usePermission('content');
 */
const usePermission = (resource) => {
  const { user } = useAuth();

  // Define permissions matrix
  const permissions = {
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

  /**
   * Check if user has specific permission
   * @param {string} action - create, read, update, delete
   * @returns {boolean}
   */
  const hasPermission = (action) => {
    if (!user || !user.role) return false;
    
    const rolePermissions = permissions[user.role];
    if (!rolePermissions) return false;
    
    const resourcePermissions = rolePermissions[resource];
    if (!resourcePermissions) return false;
    
    return resourcePermissions.includes(action);
  };

  /**
   * Check if user is admin
   * @returns {boolean}
   */
  const isAdmin = () => {
    return user && user.role === 'admin';
  };

  /**
   * Check if user is editor
   * @returns {boolean}
   */
  const isEditor = () => {
    return user && user.role === 'editor';
  };

  /**
   * Check if user is viewer
   * @returns {boolean}
   */
  const isViewer = () => {
    return user && user.role === 'viewer';
  };

  /**
   * Check if user can edit (admin or editor)
   * @returns {boolean}
   */
  const canEdit = () => {
    return user && ['admin', 'editor'].includes(user.role);
  };

  return {
    // Permission checkers
    canCreate: hasPermission('create'),
    canRead: hasPermission('read'),
    canUpdate: hasPermission('update'),
    canDelete: hasPermission('delete'),
    hasPermission,
    
    // Role checkers
    isAdmin: isAdmin(),
    isEditor: isEditor(),
    isViewer: isViewer(),
    canEdit: canEdit(),
    
    // User info
    role: user?.role,
    user
  };
};

export default usePermission;