// components/layout/Navbar.jsx - WITH AVATAR
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiUser, FiChevronDown, FiLogOut, FiSettings } from 'react-icons/fi';
import NotificationBell from '../NotificationBell';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get user initials for fallback
  const getUserInitials = () => {
    if (!user?.name) return 'A';
    const names = user.name.split(' ');
    if (names.length > 1) {
      return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
    }
    return user.name.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left Side - Menu Button */}
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="text-gray-600 hover:text-gray-900 focus:outline-none lg:hidden"
          >
            <FiMenu className="w-6 h-6" />
          </button>
          
          <div className="ml-4 lg:ml-0">
            <h2 className="text-xl font-semibold text-gray-800">
              Content Management System
            </h2>
          </div>
        </div>

        {/* Right Side - Notifications & User */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <NotificationBell />

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-3 transition-all rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              {/* Avatar Image or Initials */}
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="object-cover w-10 h-10 transition-colors border-2 border-gray-200 rounded-full hover:border-indigo-500"
                  onError={(e) => {
                    // Fallback to initials if image fails to load
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              
              {/* Fallback Initials (hidden if avatar exists) */}
              <div 
                className={`flex items-center justify-center w-10 h-10 font-semibold text-white bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-full border-2 border-gray-200 hover:border-indigo-500 transition-colors ${
                  user?.avatar ? 'hidden' : 'flex'
                }`}
              >
                {getUserInitials()}
              </div>

              {/* User Info */}
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium text-gray-700 max-w-[150px] truncate">
                  {user?.name || 'Admin User'}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {user?.role || 'admin'}
                </p>
              </div>

              {/* Dropdown Arrow */}
              <FiChevronDown 
                className={`w-4 h-4 text-gray-600 transition-transform ${
                  showDropdown ? 'rotate-180' : ''
                }`} 
              />
            </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowDropdown(false)}
                ></div>

                {/* Menu */}
                <div className="absolute right-0 z-20 w-64 mt-2 overflow-hidden bg-white border border-gray-200 rounded-lg shadow-xl">
                  {/* User Info Header */}
                  <div className="p-4 border-b border-gray-200 bg-gradient-to-br from-indigo-50 to-white">
                    <div className="flex items-center space-x-3">
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="object-cover w-12 h-12 border-2 border-white rounded-full shadow-sm"
                        />
                      ) : (
                        <div className="flex items-center justify-center w-12 h-12 text-lg font-bold text-white border-2 border-white rounded-full shadow-sm bg-gradient-to-br from-indigo-600 to-indigo-700">
                          {getUserInitials()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user?.email}
                        </p>
                        <span className="inline-block px-2 py-0.5 mt-1 text-xs font-medium text-indigo-700 bg-indigo-100 rounded-full capitalize">
                          {user?.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        navigate('/profile');
                        setShowDropdown(false);
                      }}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-indigo-600"
                    >
                      <FiUser className="w-4 h-4 mr-3" />
                      View Profile
                    </button>

                    <button
                      onClick={() => {
                        navigate('/profile/edit');
                        setShowDropdown(false);
                      }}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-indigo-600"
                    >
                      <FiSettings className="w-4 h-4 mr-3" />
                      Edit Profile
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-200">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <FiLogOut className="w-4 h-4 mr-3" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;