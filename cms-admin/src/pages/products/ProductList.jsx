// pages/products/ProductList.jsx - WITH RBAC
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import productService from '../../services/productService';
import Pagination from '../../components/common/Pagination';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiPlus, FiEye, FiEyeOff, FiSearch, FiStar, FiLock } from 'react-icons/fi';
import usePermission from '../../hooks/usePermission';

const ProductList = () => {
  const navigate = useNavigate();
  const { canCreate, canUpdate, canDelete, isViewer } = usePermission('product');
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const statuses = ['all', 'draft', 'published', 'archived'];

  useEffect(() => {
    fetchProducts();
  }, [currentPage, itemsPerPage, filterStatus, filterCategory, searchTerm]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sortBy: 'createdAt',
        sortOrder: 'DESC'
      };

      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterCategory !== 'all') params.category = filterCategory;
      if (searchTerm) params.search = searchTerm;

      const response = await productService.getAll(params);
      
      setProducts(response.data || []);
      
      if (response.pagination) {
        setTotalItems(response.pagination.totalItems);
        setTotalPages(response.pagination.totalPages);
      } else {
        setTotalItems(response.data?.length || 0);
        setTotalPages(1);
      }
    } catch (error) {
      toast.error('Failed to fetch products');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!canDelete) {
      toast.error('You do not have permission to delete products');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await productService.delete(id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error(error.message || 'Failed to delete product');
    }
  };

  const handleToggleStatus = async (product) => {
    if (!canUpdate) {
      toast.error('You do not have permission to update products');
      return;
    }

    try {
      if (product.status === 'published') {
        await productService.unpublish(product.id);
        toast.success('Product unpublished');
      } else {
        await productService.publish(product.id);
        toast.success('Product published');
      }
      fetchProducts();
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleEdit = (productId) => {
    if (!canUpdate) {
      toast.error('You do not have permission to edit products');
      return;
    }
    navigate(`/products/edit/${productId}`);
  };

  // Get unique categories
  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const getStatusBadge = (status) => {
    const badges = {
      published: 'bg-green-100 text-green-800',
      draft: 'bg-yellow-100 text-yellow-800',
      archived: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${badges[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
            <p className="mt-1 text-gray-600">
              Manage your product catalog
              {isViewer && (
                <span className="ml-2 text-xs font-semibold text-amber-600">
                  (View Only - You cannot create or edit)
                </span>
              )}
            </p>
          </div>
          {canCreate ? (
            <button
              onClick={() => navigate('/products/create')}
              className="flex items-center justify-center px-4 py-2 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              <FiPlus className="mr-2" />
              Add Product
            </button>
          ) : (
            <button
              disabled
              className="flex items-center justify-center px-4 py-2 text-gray-500 bg-gray-300 rounded-lg cursor-not-allowed"
              title="You don't have permission to create products"
            >
              <FiLock className="mr-2" />
              Add Product
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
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

      {/* Product Grid */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-600">No products found</p>
            {canCreate && (
              <button
                onClick={() => navigate('/products/create')}
                className="mt-4 font-medium text-indigo-600 hover:text-indigo-700"
              >
                Add your first product
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div key={product.id} className="overflow-hidden transition-shadow border border-gray-200 rounded-lg hover:shadow-lg">
                {/* Product Image */}
                <div className="relative h-48 bg-gray-200">
                  {product.mainImage ? (
                    <img
                      src={product.mainImage}
                      alt={product.name}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      No Image
                    </div>
                  )}
                  {product.isFeatured && (
                    <div className="absolute p-2 text-white bg-yellow-500 rounded-full top-2 right-2">
                      <FiStar className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{product.name}</h3>
                    {getStatusBadge(product.status)}
                  </div>
                  
                  {product.category && (
                    <p className="mb-2 text-xs text-gray-500">{product.category}</p>
                  )}
                  
                  <p className="mb-3 text-sm text-gray-600 line-clamp-2">
                    {product.shortDescription || product.description || 'No description'}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold text-indigo-600">
                      {formatPrice(product.price)}
                    </span>
                    {product.stock !== null && (
                      <span className="text-sm text-gray-500">Stock: {product.stock}</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <button
                      onClick={() => handleToggleStatus(product)}
                      disabled={!canUpdate}
                      className={`${
                        canUpdate 
                          ? 'text-blue-600 hover:text-blue-900' 
                          : 'text-gray-400 cursor-not-allowed'
                      }`}
                      title={canUpdate ? (product.status === 'published' ? 'Unpublish' : 'Publish') : 'No permission'}
                    >
                      {product.status === 'published' ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => handleEdit(product.id)}
                      disabled={!canUpdate}
                      className={`${
                        canUpdate 
                          ? 'text-indigo-600 hover:text-indigo-900' 
                          : 'text-gray-400 cursor-not-allowed'
                      }`}
                      title={canUpdate ? 'Edit' : 'No permission'}
                    >
                      <FiEdit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      disabled={!canDelete}
                      className={`${
                        canDelete 
                          ? 'text-red-600 hover:text-red-900' 
                          : 'text-gray-400 cursor-not-allowed'
                      }`}
                      title={canDelete ? 'Delete' : 'No permission'}
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="p-4 bg-white rounded-lg shadow">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Total: {totalItems} product(s)</span>
          <span>
            Published: {products.filter(p => p.status === 'published').length} | 
            Draft: {products.filter(p => p.status === 'draft').length}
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
          pageSizeOptions={[10, 25, 50, 100]}
        />
      )}
    </div>
  );
};

export default ProductList;