// pages/content/ContentList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import contentService from '../../services/contentService';
import Pagination from '../../components/common/Pagination';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiPlus, FiEye, FiEyeOff, FiSearch } from 'react-icons/fi';

const ContentList = () => {
  const navigate = useNavigate();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState(''); // For input field
  const [filterSection, setFilterSection] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const sections = ['all', 'home', 'about', 'contact', 'footer', 'header'];
  const statuses = ['all', 'draft', 'published'];

  useEffect(() => {
    fetchContents();
  }, [currentPage, itemsPerPage, filterStatus, filterSection, searchTerm]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sortBy: 'updatedAt',
        sortOrder: 'DESC'
      };

      if (filterSection !== 'all') params.section = filterSection;
      if (filterStatus !== 'all') params.status = filterStatus;
      if (searchTerm) params.search = searchTerm;

      const response = await contentService.getAll(params);
      setContents(response.data || []);

      // Set pagination data
      if (response.pagination) {
        setTotalItems(response.pagination.totalItems);
        setTotalPages(response.pagination.totalPages);
      } else {
        setTotalItems(response.data?.length || 0);
        setTotalPages(1);
      }
    } catch (error) {
      toast.error('Failed to fetch contents');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this content?')) {
      return;
    }

    try {
      await contentService.delete(id);
      toast.success('Content deleted successfully');
      fetchContents();
    } catch (error) {
      toast.error(error.message || 'Failed to delete content');
    }
  };

  const handleToggleStatus = async (content) => {
    try {
      if (content.status === 'published') {
        await contentService.unpublish(content.id);
        toast.success('Content unpublished');
      } else {
        await contentService.publish(content.id);
        toast.success('Content published');
      }
      fetchContents();
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Filter contents
  const filteredContents = contents;

  const getStatusBadge = (status) => {
    if (status === 'published') {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          Published
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
        Draft
      </span>
    );
  };

  const getSectionBadge = (section) => {
    const colors = {
      home: 'bg-blue-100 text-blue-800',
      about: 'bg-purple-100 text-purple-800',
      contact: 'bg-pink-100 text-pink-800',
      footer: 'bg-gray-100 text-gray-800',
      header: 'bg-indigo-100 text-indigo-800',
    };

    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[section] || 'bg-gray-100 text-gray-800'}`}>
        {section}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Content Management</h1>
            <p className="mt-1 text-gray-600">Manage your website content sections</p>
          </div>
          <button
            onClick={() => navigate('/content/create')}
            className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FiPlus className="mr-2" />
            Create Content
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Section Filter */}
          <select
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {sections.map((section) => (
              <option key={section} value={section}>
                {section === 'all' ? 'All Sections' : section.charAt(0).toUpperCase() + section.slice(1)}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading contents...</p>
          </div>
        ) : filteredContents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-600">No contents found</p>
            <button
              onClick={() => navigate('/content/create')}
              className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Create your first content
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Updated
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredContents.map((content) => (
                  <tr key={content.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getSectionBadge(content.section)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {content.title || 'Untitled'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {content.subtitle || 'No subtitle'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(content.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(content.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggleStatus(content)}
                          className="text-blue-600 hover:text-blue-900"
                          title={content.status === 'published' ? 'Unpublish' : 'Publish'}
                        >
                          {content.status === 'published' ? <FiEyeOff /> : <FiEye />}
                        </button>
                        <button
                          onClick={() => navigate(`/content/edit/${content.id}`)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDelete(content.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Total: {totalItems} content(s)</span>
          <span>
            Published: {filteredContents.filter(c => c.status === 'published').length} | 
            Draft: {filteredContents.filter(c => c.status === 'draft').length}
          </span>
        </div>
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          pageSizeOptions={[10, 25, 50]}
        />
      )}
    </div>
  );
};

export default ContentList;