// components/layout/Sidebar.jsx - WITH RBAC
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome,
  FiFileText,
  FiPackage,
  FiUsers,
  FiImage,
  FiSettings,
  FiLogOut,
  FiFolder,
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();
  const { logout, user, hasPermission } = useAuth();

  // Menu configuration with permission checks
  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: FiHome, 
      path: '/dashboard', 
      permission: null, // Everyone can access
      adminOnly: false
    },
    { 
      name: 'Content', 
      icon: FiFileText, 
      path: '/content', 
      permission: { resource: 'content', action: 'read' },
      adminOnly: false
    },
    { 
      name: 'Products', 
      icon: FiPackage, 
      path: '/products', 
      permission: { resource: 'product', action: 'read' },
      adminOnly: false
    },
    { 
      name: 'Categories', 
      icon: FiFolder, 
      path: '/categories', 
      permission: { resource: 'category', action: 'read' },
      adminOnly: false
    },
    { 
      name: 'Media', 
      icon: FiImage, 
      path: '/media', 
      permission: { resource: 'media', action: 'read' },
      adminOnly: false
    },
    { 
      name: 'Users', 
      icon: FiUsers, 
      path: '/users', 
      permission: { resource: 'user', action: 'read' },
      adminOnly: true // Only show for admin
    },
    { 
      name: 'Settings', 
      icon: FiSettings, 
      path: '/settings', 
      permission: { resource: 'settings', action: 'read' },
      adminOnly: false
    },
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  // Filter menu items based on user permissions
  const visibleMenuItems = menuItems.filter(item => {
    // Check if admin only menu
    if (item.adminOnly && user?.role !== 'admin') return false;
    
    if (!item.permission) return true; // No permission required
    return hasPermission(item.permission.resource, item.permission.action);
  });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 bg-gray-800 border-b border-gray-700">
            <h1 className="text-2xl font-bold text-white">RATAPIN</h1>
          </div>

          {/* User Role Badge */}
          {user && (
            <div className="px-4 py-3 bg-gray-800 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Logged in as</span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  user.role === 'admin' ? 'bg-purple-600 text-white' :
                  user.role === 'editor' ? 'bg-blue-600 text-white' :
                  'bg-gray-600 text-white'
                }`}>
                  {user.role?.toUpperCase()}
                </span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 py-4 overflow-y-auto">
            <ul className="px-3 space-y-1">
              {visibleMenuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-3 text-gray-300 rounded-lg transition-colors duration-150 ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'hover:bg-gray-800 hover:text-white'
                      }`
                    }
                    onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    <span className="font-medium">{item.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-gray-300 transition-colors duration-150 rounded-lg hover:bg-red-600 hover:text-white"
            >
              <FiLogOut className="w-5 h-5 mr-3" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;