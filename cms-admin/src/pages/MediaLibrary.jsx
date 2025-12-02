// pages/MediaLibrary.jsx
import React, { useState, useEffect } from 'react';
import uploadService from '../services/uploadService';
import { toast } from 'react-toastify';
import { 
  FiUpload, FiTrash2, FiDownload, FiCopy, FiSearch, 
  FiFilter, FiX, FiImage, FiCheck 
} from 'react-icons/fi';

const MediaLibrary = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFolder, setFilterFolder] = useState('all');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // grid or list

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await uploadService.getList();
      setFiles(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch media files');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const uploadFiles = e.target.files;
    if (!uploadFiles || uploadFiles.length === 0) return;

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadMultiple(uploadFiles, 'temp');
      
      if (response.success) {
        toast.success(`${uploadFiles.length} file(s) uploaded successfully`);
        fetchFiles();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload files');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      await uploadService.deleteImage(filename);
      toast.success('File deleted successfully');
      fetchFiles();
      setSelectedFiles(selectedFiles.filter(f => f !== filename));
    } catch (error) {
      toast.error(error.message || 'Failed to delete file');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedFiles.length === 0) {
      toast.warning('No files selected');
      return;
    }

    if (!window.confirm(`Delete ${selectedFiles.length} selected file(s)?`)) {
      return;
    }

    try {
      for (const filename of selectedFiles) {
        await uploadService.deleteImage(filename);
      }
      toast.success(`${selectedFiles.length} file(s) deleted successfully`);
      fetchFiles();
      setSelectedFiles([]);
    } catch (error) {
      toast.error(error.message || 'Failed to delete files');
    }
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard!');
  };

  const downloadFile = (url, filename) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download started');
  };

  const toggleSelectFile = (filename) => {
    if (selectedFiles.includes(filename)) {
      setSelectedFiles(selectedFiles.filter(f => f !== filename));
    } else {
      setSelectedFiles([...selectedFiles, filename]);
    }
  };

  const selectAllFiles = () => {
    if (selectedFiles.length === filteredFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredFiles.map(f => `${f.folder}/${f.filename}`));
    }
  };

  // Get unique folders
  const folders = ['all', ...new Set(files.map(f => f.folder))];

  // Filter files
  const filteredFiles = files.filter((file) => {
    const matchSearch = file.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFolder = filterFolder === 'all' || file.folder === filterFolder;
    return matchSearch && matchFolder;
  });

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
            <p className="mt-1 text-gray-600">Manage your uploaded images and files</p>
          </div>
          <label className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer">
            <FiUpload className="mr-2" />
            {uploadingImage ? 'Uploading...' : 'Upload Files'}
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleUpload}
              disabled={uploadingImage}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Files</p>
          <p className="text-2xl font-bold text-gray-900">{files.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Products</p>
          <p className="text-2xl font-bold text-blue-600">
            {files.filter(f => f.folder === 'products').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Content</p>
          <p className="text-2xl font-bold text-green-600">
            {files.filter(f => f.folder === 'content').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Size</p>
          <p className="text-2xl font-bold text-purple-600">
            {formatFileSize(files.reduce((acc, f) => acc + f.size, 0))}
          </p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Folder Filter */}
          <select
            value={filterFolder}
            onChange={(e) => setFilterFolder(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {folders.map((folder) => (
              <option key={folder} value={folder}>
                {folder === 'all' ? 'All Folders' : folder.charAt(0).toUpperCase() + folder.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Bulk Actions */}
        {selectedFiles.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
            <span className="text-sm text-indigo-900 font-medium">
              {selectedFiles.length} file(s) selected
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedFiles([])}
                className="px-3 py-1 text-sm text-gray-700 hover:text-gray-900"
              >
                Clear
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Files Grid/List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading files...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="p-12 text-center">
            <FiImage className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-600">No files found</p>
            <label className="mt-4 inline-block text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer">
              Upload your first file
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        ) : (
          <div className="p-6">
            {/* Select All */}
            <div className="mb-4 flex items-center">
              <input
                type="checkbox"
                checked={selectedFiles.length === filteredFiles.length && filteredFiles.length > 0}
                onChange={selectAllFiles}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Select All ({filteredFiles.length})
              </label>
            </div>

            {/* Files Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredFiles.map((file) => {
                const fullFilename = `${file.folder}/${file.filename}`;
                const isSelected = selectedFiles.includes(fullFilename);

                return (
                  <div
                    key={fullFilename}
                    className={`relative group border-2 rounded-lg overflow-hidden transition-all ${
                      isSelected ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-200'
                    }`}
                  >
                    {/* Checkbox */}
                    <div className="absolute top-2 left-2 z-10">
                      <button
                        onClick={() => toggleSelectFile(fullFilename)}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border-2 border-gray-300 group-hover:border-indigo-500'
                        }`}
                      >
                        {isSelected && <FiCheck className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Image */}
                    <div className="aspect-square bg-gray-100">
                      <img
                        src={file.url}
                        alt={file.filename}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* File Info */}
                    <div className="p-2">
                      <p className="text-xs text-gray-900 truncate font-medium">
                        {file.filename}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.size)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(file.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(file.url)}
                          className="p-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100"
                          title="Copy URL"
                        >
                          <FiCopy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadFile(file.url, file.filename)}
                          className="p-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100"
                          title="Download"
                        >
                          <FiDownload className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(fullFilename)}
                          className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          title="Delete"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLibrary;