// pages/Profile.jsx - COMPLETE PROFILE PAGE
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FiUser, 
  FiMail, 
  FiShield, 
  FiCalendar, 
  FiEdit2,
  FiClock
} from 'react-icons/fi';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        await refreshUser();
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [refreshUser]);

  const getUserInitials = () => {
    if (!user?.name) return 'A';
    const names = user.name.split(' ');
    if (names.length > 1) {
      return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
    }
    return user.name.charAt(0).toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'editor':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'viewer':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-1 text-gray-600">View and manage your profile information</p>
        </div>
        <button
          onClick={() => navigate('/profile/edit')}
          className="flex items-center px-4 py-2 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          <FiEdit2 className="mr-2" />
          Edit Profile
        </button>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        {/* Cover Image */}
        <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

        {/* Profile Content */}
        <div className="px-6 pb-6">
          {/* Avatar & Name Section */}
          <div className="flex flex-col items-center -mt-16 sm:flex-row sm:items-end sm:space-x-5">
            {/* Avatar */}
            <div className="relative">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="object-cover w-32 h-32 border-4 border-white rounded-full shadow-lg"
                />
              ) : (
                <div className="flex items-center justify-center w-32 h-32 text-4xl font-bold text-white border-4 border-white rounded-full shadow-lg bg-gradient-to-br from-indigo-600 to-indigo-700">
                  {getUserInitials()}
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-4 border-white rounded-full"></div>
            </div>

            {/* Name & Role */}
            <div className="mt-4 text-center sm:mt-0 sm:text-left sm:flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
              <div className="flex items-center justify-center mt-2 space-x-2 sm:justify-start">
                <span className={`inline-flex items-center px-3 py-1 text-sm font-medium border rounded-full capitalize ${getRoleBadgeColor(user?.role)}`}>
                  <FiShield className="w-4 h-4 mr-1" />
                  {user?.role}
                </span>
                <span className={`inline-flex items-center px-3 py-1 text-sm font-medium border rounded-full ${
                  user?.isActive 
                    ? 'bg-green-100 text-green-800 border-green-200' 
                    : 'bg-red-100 text-red-800 border-red-200'
                }`}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {user?.bio && (
            <div className="p-4 mt-6 border border-gray-200 rounded-lg bg-gray-50">
              <h3 className="mb-2 text-sm font-semibold text-gray-700">Bio</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{user.bio}</p>
            </div>
          )}

          {/* Info Grid */}
          <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-2">
            {/* Username */}
            <div className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50">
                <FiUser className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Username</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">@{user?.username || 'N/A'}</p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
                <FiMail className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Email Address</p>
                <p className="mt-1 text-sm font-semibold text-gray-900 break-all">{user?.email || 'N/A'}</p>
              </div>
            </div>

            {/* Member Since */}
            <div className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50">
                <FiCalendar className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Member Since</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatDate(user?.createdAt)}
                </p>
              </div>
            </div>

            {/* Last Login */}
            <div className="flex items-start space-x-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50">
                <FiClock className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Last Login</p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {formatDateTime(user?.lastLogin)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Account Security */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Account Security</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Password</p>
                <p className="text-xs text-gray-500">Last changed 30 days ago</p>
              </div>
              <button
                onClick={() => navigate('/profile/change-password')}
                className="px-3 py-1 text-sm text-indigo-600 transition-colors border border-indigo-600 rounded-lg hover:bg-indigo-50"
              >
                Change
              </button>
            </div>
          </div>
        </div>

        {/* Account Stats */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Activity Stats</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Account Status</p>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                user?.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Role Type</p>
              <span className="text-sm font-medium text-gray-900 capitalize">
                {user?.role}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Account Age</p>
              <span className="text-sm font-medium text-gray-900">
                {user?.createdAt ? 
                  Math.floor((Date.now() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)) 
                  : 0} days
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;