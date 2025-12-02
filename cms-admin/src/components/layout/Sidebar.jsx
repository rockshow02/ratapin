// components/layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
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
  const { logout, isAdmin } = useAuth();

  const menuItems = [
    { name: 'Dashboard', icon: FiHome, path: '/dashboard', roles: ['admin', 'editor', 'viewer'] },
    { name: 'Content', icon: FiFileText, path: '/content', roles: ['admin', 'editor'] },
    { name: 'Products', icon: FiPackage, path: '/products', roles: ['admin', 'editor'] },
    { name: 'Categories', icon: FiFolder, path: '/categories', roles: ['admin', 'editor'] },
    { name: 'Media', icon: FiImage, path: '/media', roles: ['admin', 'editor'] },
    { name: 'Users', icon: FiUsers, path: '/users', roles: ['admin'] },
    { name: 'Settings', icon: FiSettings, path: '/settings', roles: ['admin'] },
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      window.location.href = '/login';
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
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

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => {
                // Show menu based on user role
                if (item.roles.includes('admin') && !isAdmin()) {
                  return null;
                }

                return (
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
                );
              })}
            </ul>
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-gray-300 hover:bg-red-600 hover:text-white rounded-lg transition-colors duration-150"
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