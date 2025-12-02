// pages/categories/CategoryList.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import categoryService from '../../services/categoryService';
import { 
  FiPlus, FiEdit2, FiTrash2, FiChevronRight, FiChevronDown,
  FiFolder, FiFolderPlus, FiPackage, FiX, FiImage
} from 'react-icons/fi';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    parentId: null,
    image: '',
    icon: '',
    color: '',
    isActive: true,
    isFeatured: false,
    order: 0
  });

  useEffect(() => {
    fetchCategories();
  }, []);

const fetchCategories = async () => {
  try {
    setLoading(true);
    console.log('Fetching categories...');
    
    const [flatResponse, treeResponse] = await Promise.all([
      categoryService.getAll(),
      categoryService.getTree()
    ]);
    
    console.log('Flat response:', flatResponse);
    console.log('Tree response:', treeResponse);
    
    setCategories(flatResponse.data || []);
    setTreeData(treeResponse.data || []);
    
    // Auto-expand root nodes
    const rootIds = (treeResponse.data || []).map(cat => cat.id);
    setExpandedNodes(new Set(rootIds));
  } catch (error) {
    console.error('Fetch error:', error);
    toast.error('Failed to fetch categories');
  } finally {
    setLoading(false);
  }
};


  const handleOpenModal = (category = null, parentId = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        parentId: category.parentId,
        image: category.image || '',
        icon: category.icon || '',
        color: category.color || '',
        isActive: category.isActive,
        isFeatured: category.isFeatured,
        order: category.order || 0
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        parentId: parentId,
        image: '',
        icon: '',
        color: '',
        isActive: true,
        isFeatured: false,
        order: 0
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error('Category name is required');
      return;
    }

    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, formData);
        toast.success('Category updated successfully');
      } else {
        await categoryService.create(formData);
        toast.success('Category created successfully');
      }

      fetchCategories();
      handleCloseModal();
    } catch (error) {
      toast.error(error.message || 'Failed to save category');
    }
  };

  const handleDelete = async (categoryId, categoryName) => {
    if (!window.confirm(`Delete category "${categoryName}"?`)) return;

    try {
      await categoryService.delete(categoryId);
      toast.success('Category deleted successfully');
      fetchCategories();
    } catch (error) {
      if (error.message?.includes('children')) {
        const forceDelete = window.confirm(
          'This category has children. Delete anyway? (Children will become root categories)'
        );
        if (forceDelete) {
          try {
            await categoryService.delete(categoryId, true);
            toast.success('Category deleted successfully');
            fetchCategories();
          } catch (err) {
            toast.error('Failed to delete category');
          }
        }
      } else {
        toast.error(error.message || 'Failed to delete category');
      }
    }
  };

  const toggleNode = (nodeId) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderTreeNode = (category, level = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedNodes.has(category.id);

    return (
      <div key={category.id}>
        <div
          className={`flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg ${
            level > 0 ? 'ml-' + (level * 6) : ''
          }`}
          style={{ marginLeft: `${level * 24}px` }}
        >
          <div className="flex items-center flex-1">
            {/* Expand/Collapse Button */}
            {hasChildren ? (
              <button
                onClick={() => toggleNode(category.id)}
                className="mr-2 text-gray-500 hover:text-gray-700"
              >
                {isExpanded ? (
                  <FiChevronDown className="w-4 h-4" />
                ) : (
                  <FiChevronRight className="w-4 h-4" />
                )}
              </button>
            ) : (
              <span className="w-6 mr-2"></span>
            )}

            {/* Icon/Image */}
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
                className="w-8 h-8 rounded object-cover mr-3"
              />
            ) : (
              <div
                className={`w-8 h-8 rounded flex items-center justify-center mr-3`}
                style={{ backgroundColor: category.color || '#e5e7eb' }}
              >
                {category.icon ? (
                  <span>{category.icon}</span>
                ) : (
                  <FiFolder className="w-4 h-4 text-gray-600" />
                )}
              </div>
            )}

            {/* Category Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{category.name}</span>
                {category.isFeatured && (
                  <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                    Featured
                  </span>
                )}
                {!category.isActive && (
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-800 text-xs rounded-full">
                    Inactive
                  </span>
                )}
              </div>
              {category.description && (
                <p className="text-sm text-gray-500 mt-0.5">{category.description}</p>
              )}
              <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                <span>Slug: {category.slug}</span>
                {category.productCount !== undefined && (
                  <span className="flex items-center">
                    <FiPackage className="w-3 h-3 mr-1" />
                    {category.productCount} products
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={() => handleOpenModal(null, category.id)}
              className="p-1.5 text-green-600 hover:bg-green-50 rounded"
              title="Add subcategory"
            >
              <FiFolderPlus className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleOpenModal(category)}
              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded"
              title="Edit"
            >
              <FiEdit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDelete(category.id, category.name)}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
              title="Delete"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Render Children */}
        {hasChildren && isExpanded && (
          <div>
            {category.children.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
            <p className="mt-1 text-gray-600">Organize products with hierarchical categories</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FiPlus className="mr-2" />
            Add Root Category
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Categories</p>
          <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Root Categories</p>
          <p className="text-2xl font-bold text-indigo-600">
            {categories.filter(c => !c.parentId).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Featured</p>
          <p className="text-2xl font-bold text-yellow-600">
            {categories.filter(c => c.isFeatured).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-2xl font-bold text-green-600">
            {categories.filter(c => c.isActive).length}
          </p>
        </div>
      </div>

      {/* Category Tree */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-semibold text-gray-900">Category Hierarchy</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading categories...</p>
          </div>
        ) : treeData.length === 0 ? (
          <div className="p-12 text-center">
            <FiFolder className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-600">No categories yet</p>
            <button
              onClick={() => handleOpenModal()}
              className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Create your first category
            </button>
          </div>
        ) : (
          <div className="p-4">
            {treeData.map(category => renderTreeNode(category))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Electronics, Fashion, etc."
                    required
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="electronics (auto-generated if empty)"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Leave empty to auto-generate from name
                  </p>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Parent Category
                  </label>
                  <select
                    value={formData.parentId || ''}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      parentId: e.target.value ? parseInt(e.target.value) : null 
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">None (Root Category)</option>
                    {categories
                      .filter(c => !editingCategory || c.id !== editingCategory.id)
                      .map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {'  '.repeat(cat.level || 0)}
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Category description..."
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Icon/Emoji
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="📱 or 🎨"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Color
                  </label>
                  <input
                    type="color"
                    value={formData.color || '#e5e7eb'}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full h-10 px-1 py-1 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="0"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Featured</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryList;