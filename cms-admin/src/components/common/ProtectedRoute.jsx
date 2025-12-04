// components/common/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiAlertCircle, FiLock } from 'react-icons/fi';

/**
 * ProtectedRoute Component
 * Protects routes based on authentication and permissions
 * 
 * Usage:
 * <ProtectedRoute resource="product" action="create">
 *   <ProductForm />
 * </ProtectedRoute>
 */
const ProtectedRoute = ({ 
  children, 
  resource = null, 
  action = 'read',
  requireAuth = true 
}) => {
  const { isAuthenticated, loading, hasPermission } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // If authentication is required and user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If specific resource permission is required
  if (resource && !hasPermission(resource, action)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="max-w-md p-8 text-center bg-white rounded-lg shadow-lg">
          <div className="flex justify-center mb-4">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
              <FiLock className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900">Access Denied</h2>
          <p className="mb-6 text-gray-600">
            You don't have permission to {action} {resource}.
            <br />
            Please contact your administrator if you believe this is an error.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // User has permission, render children
  return children;
};

/**
 * ReadOnlyWrapper Component
 * Wraps forms/pages to make them read-only for viewers
 */
export const ReadOnlyWrapper = ({ children, resource }) => {
  const { hasPermission, isViewer } = useAuth();
  const canEdit = hasPermission(resource, 'update');

  if (!canEdit && isViewer) {
    return (
      <div className="space-y-4">
        {/* Read-Only Banner */}
        <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
          <div className="flex items-center">
            <FiAlertCircle className="w-5 h-5 mr-3 text-amber-600" />
            <div>
              <h3 className="font-semibold text-amber-900">View Only Mode</h3>
              <p className="text-sm text-amber-700">
                You are viewing this {resource} in read-only mode. You cannot make any changes.
              </p>
            </div>
          </div>
        </div>
        
        {/* Make form fields read-only */}
        <div className="opacity-75 pointer-events-none">
          {children}
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;