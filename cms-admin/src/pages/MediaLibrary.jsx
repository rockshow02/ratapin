// pages/MediaLibrary.jsx - WITH RBAC
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import mediaService from '../services/mediaService';
import uploadService from '../services/uploadService';
import usePermission from '../hooks/usePermission';
import { 
  FiUpload, FiTrash2, FiDownload, FiSearch, 
  FiImage, FiFile, FiX, FiAlertCircle, FiLock 
} from 'react-icons/fi';

const MediaLibrary = () => {
  const { canCreate, canDelete, isAdmin, isViewer } = usePermission('media');
  
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);

  const folders = ['all', 'products', 'content', 'users', 'settings'];

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await mediaService.getAll();
      setMedia(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch media');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    if (!canCreate) {
      toast.error('You do not have permission to upload files');
      return;
    }

    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploading(true);
      const folder = selectedFolder === 'all' ? 'temp' : selectedFolder;
      const response = await uploadService.uploadMultiple(files, folder);
      
      if (response.success) {
        toast.success(`${files.length} file(s) uploaded successfully`);
        fetchMedia();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (folder, filename) => {
    if (!canDelete) {
      toast.error('You do not have permission to delete files');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await mediaService.delete(folder, filename);
      toast.success('File deleted successfully');
      fetchMedia();
    } catch (error) {
      toast.error(error.message || 'Failed to delete file');
    }
  };

  const handleBulkDelete = async () => {
    if (!canDelete) {
      toast.error('You do not have permission to delete files');
      return;
    }

    if (selectedItems.length === 0) {
      toast.error('No items selected');
      return;
    }

    if (!window.confirm(`Delete ${selectedItems.length} file(s)?`)) return;

    try {
      await mediaService.bulkDelete(selectedItems);
      toast.success(`${selectedItems.length} file(s) deleted successfully`);
      setSelectedItems([]);
      fetchMedia();
    } catch (error) {
      toast.error(error.message || 'Failed to delete files');
    }
  };

  const toggleSelection = (file) => {
  setSelectedItems(prev =>
    prev.some(x => x.filename === file.filename && x.folder === file.folder)
      ? prev.filter(x => !(x.filename === file.filename && x.folder === file.folder))
      : [...prev, file]
  );
};

  // Filter media
  const filteredMedia = media.filter(item => {
    const matchFolder = selectedFolder === 'all' || item.folder === selectedFolder;
    const matchSearch = item.filename?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchFolder && matchSearch;
  });

  const getFileIcon = (filename) => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
    return imageExts.includes(ext) ? FiImage : FiFile;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
            <p className="mt-1 text-gray-600">
              Manage your uploaded files
              {!canCreate && (
                <span className="ml-2 text-xs font-semibold text-amber-600">
                  (View Only - You cannot upload or delete)
                </span>
              )}
            </p>
          </div>
          {canCreate ? (
            <label className="flex items-center justify-center px-4 py-2 text-white transition-colors bg-indigo-600 rounded-lg cursor-pointer hover:bg-indigo-700">
              <FiUpload className="mr-2" />
              {uploading ? 'Uploading...' : 'Upload Files'}
              <input
                type="file"
                multiple
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
                accept="image/*"
              />
            </label>
          ) : (
            <button
              disabled
              className="flex items-center justify-center px-4 py-2 text-gray-500 bg-gray-300 rounded-lg cursor-not-allowed"
              title="You don't have permission to upload files"
            >
              <FiLock className="mr-2" />
              Upload Files
            </button>
          )}
        </div>
      </div>

      {/* Permission Warning */}
      {!canCreate && (
        <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
          <div className="flex items-start">
            <FiAlertCircle className="w-5 h-5 text-amber-600 mr-3 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900">
                {isViewer ? 'View Only Mode' : 'Limited Access'}
              </h3>
              <p className="mt-1 text-sm text-amber-700">
                {isViewer 
                  ? 'You can only view media files. You cannot upload or delete files.'
                  : 'You can view media files but cannot upload new files. Only administrators can upload and delete files.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Folder Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {folders.map((folder) => (
                <option key={folder} value={folder}>
                  {folder === 'all' ? 'All Folders' : folder.charAt(0).toUpperCase() + folder.slice(1)}
                </option>
              ))}
            </select>

            {selectedItems.length > 0 && canDelete && (
              <button
                onClick={handleBulkDelete}
                className="px-4 py-2 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
              >
                <FiTrash2 className="inline mr-2" />
                Delete ({selectedItems.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading media...</p>
          </div>
        ) : filteredMedia.length === 0 ? (
          <div className="p-12 text-center">
            <FiImage className="w-12 h-12 mx-auto text-gray-300" />
            <p className="mt-4 text-gray-600">No files found</p>
            {canCreate && (
              <label className="inline-flex items-center mt-4 font-medium text-indigo-600 cursor-pointer hover:text-indigo-700">
                Upload your first file
                <input
                  type="file"
                  multiple
                  onChange={handleUpload}
                  className="hidden"
                  accept="image/*"
                />
              </label>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 p-6 md:grid-cols-4 lg:grid-cols-6">
            {filteredMedia.map((item) => {
              const FileIcon = getFileIcon(item.filename);
              const isImage = item.url?.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
              
              return (
                <div
                  key={item.id}
                  className={`relative group border-2 rounded-lg overflow-hidden transition-all ${
                    selectedItems.includes(item.id)
                      ? 'border-indigo-500 ring-2 ring-indigo-200'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  {/* Selection Checkbox */}
                  {canDelete && (
                    <div className="absolute z-10 top-2 left-2">
                      <input
                        type="checkbox"
                        checked={selectedItems.some(x => x.filename === item.filename && x.folder === item.folder)}
                        onChange={() => toggleSelection(item)}
                        className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                    </div>
                  )}

                  {/* File Preview */}
                  <div className="flex items-center justify-center bg-gray-100 aspect-square">
                    {isImage ? (
                      <img
                        src={item.url}
                        alt={item.filename}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <FileIcon className="w-12 h-12 text-gray-400" />
                    )}
                  </div>

                  {/* File Info */}
                  <div className="p-2 bg-white">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {item.filename}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        {formatFileSize(item.size)}
                      </span>
                      <span className="text-xs text-gray-500 px-1.5 py-0.5 bg-gray-100 rounded">
                        {item.folder}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="absolute inset-0 flex items-center justify-center transition-opacity bg-black bg-opacity-0 opacity-0 group-hover:bg-opacity-50 group-hover:opacity-100">
                    <div className="flex items-center gap-2">
                      <a
                        href={item.url}
                        download
                        className="p-2 text-gray-700 bg-white rounded-full hover:bg-gray-100"
                        title="Download"
                      >
                        <FiDownload className="w-4 h-4" />
                      </a>
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(item.folder, item.filename)}
                          className="p-2 text-white bg-red-600 rounded-full hover:bg-red-700"
                          title="Delete"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="p-4 bg-white rounded-lg shadow">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Total: {filteredMedia.length} file(s)</span>
          <span>
            {selectedItems.length > 0 && `${selectedItems.length} selected`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MediaLibrary;