// pages/EditProfile.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import userService from "../services/userService";
import uploadService from "../services/uploadService";
import { toast } from "react-toastify";
import { FiUpload, FiX, FiUser } from "react-icons/fi";

const EditProfile = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    avatar: "",
    bio: "",
  });

  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Load data user
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        username: user.username || "",
        avatar: user.avatar || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB');
      return;
    }

    try {
      setUploadingAvatar(true);
      const response = await uploadService.uploadSingle(file, 'users');
      
      if (response.success && response.data) {
        setForm({
          ...form,
          avatar: response.data.url
        });
        toast.success('Avatar uploaded successfully');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const removeAvatar = () => {
    setForm({
      ...form,
      avatar: ''
    });
    toast.info('Avatar removed (save to apply)');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await userService.updateProfile(form);

      if (res.success) {
        toast.success('Profile updated successfully!');
        await refreshUser(); // refresh data user di navbar + layout
        navigate('/profile'); // redirect to profile page
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
        <p className="mt-1 text-gray-600">Update your profile information and avatar</p>
      </div>

      {/* Form */}
      <div className="p-6 bg-white rounded-lg shadow">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Avatar Upload */}
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Profile Picture
            </label>
            
            <div className="flex items-center gap-6">
              {/* Avatar Preview */}
              <div className="relative">
                {form.avatar ? (
                  <img
                    src={form.avatar}
                    alt="avatar preview"
                    className="object-cover w-24 h-24 border-2 border-gray-300 rounded-full"
                  />
                ) : (
                  <div className="flex items-center justify-center w-24 h-24 text-2xl font-bold text-white bg-indigo-600 border-2 border-gray-300 rounded-full">
                    {user?.name?.charAt(0).toUpperCase() || 'A'}
                  </div>
                )}
                
                {/* Remove button */}
                {form.avatar && (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    className="absolute top-0 right-0 p-1 text-white bg-red-500 rounded-full hover:bg-red-600"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Upload button */}
              <div>
                <label className="flex items-center justify-center px-4 py-2 text-indigo-600 transition-colors border-2 border-indigo-600 rounded-lg cursor-pointer hover:bg-indigo-50">
                  <FiUpload className="mr-2" />
                  {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
                <p className="mt-2 text-xs text-gray-500">
                  JPG, PNG or GIF (max. 2MB)
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          {/* Username */}
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Username <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              pattern="[a-zA-Z0-9_]+"
              title="Username can only contain letters, numbers, and underscores"
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              Only letters, numbers, and underscores allowed
            </p>
          </div>

          {/* Bio */}
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700">
              Bio
            </label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="px-6 py-2 text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingAvatar}
              className="flex items-center px-6 py-2 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiUser className="mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;