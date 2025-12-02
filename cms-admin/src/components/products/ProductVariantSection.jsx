// components/products/ProductVariantSection.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import variantService from '../../services/variantService';
import uploadService from '../../services/uploadService';
import { 
  FiPlus, FiEdit2, FiTrash2, FiStar, FiPackage, 
  FiDollarSign, FiX, FiUpload, FiCheck 
} from 'react-icons/fi';

const ProductVariantSection = ({ productId }) => {
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    attributes: {},
    price: '',
    compareAtPrice: '',
    stock: 0,
    lowStockThreshold: 10,
    images: [],
    mainImage: '',
    weight: '',
    dimensions: {},
    isActive: true,
    isDefault: false,
    order: 0
  });

  // Dynamic attribute fields
  const [attributeKey, setAttributeKey] = useState('');
  const [attributeValue, setAttributeValue] = useState('');

  useEffect(() => {
    if (productId) {
      fetchVariants();
    }
  }, [productId]);

  const fetchVariants = async () => {
    try {
      setLoading(true);
      const response = await variantService.getAll(productId);
      setVariants(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch variants');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (variant = null) => {
    if (variant) {
      setEditingVariant(variant);
      setFormData({
        name: variant.name,
        sku: variant.sku || '',
        attributes: variant.attributes || {},
        price: variant.price || '',
        compareAtPrice: variant.compareAtPrice || '',
        stock: variant.stock || 0,
        lowStockThreshold: variant.lowStockThreshold || 10,
        images: variant.images || [],
        mainImage: variant.mainImage || '',
        weight: variant.weight || '',
        dimensions: variant.dimensions || {},
        isActive: variant.isActive,
        isDefault: variant.isDefault,
        order: variant.order || 0
      });
    } else {
      setEditingVariant(null);
      setFormData({
        name: '',
        sku: '',
        attributes: {},
        price: '',
        compareAtPrice: '',
        stock: 0,
        lowStockThreshold: 10,
        images: [],
        mainImage: '',
        weight: '',
        dimensions: {},
        isActive: true,
        isDefault: false,
        order: 0
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVariant(null);
    setAttributeKey('');
    setAttributeValue('');
  };

  const handleAddAttribute = () => {
    if (attributeKey && attributeValue) {
      setFormData({
        ...formData,
        attributes: {
          ...formData.attributes,
          [attributeKey]: attributeValue
        }
      });
      setAttributeKey('');
      setAttributeValue('');
    }
  };

  const handleRemoveAttribute = (key) => {
    const newAttributes = { ...formData.attributes };
    delete newAttributes[key];
    setFormData({ ...formData, attributes: newAttributes });
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadMultiple(files, 'product');
      
      if (response.success) {
        const newImages = response.data.map(img => img.url);
        setFormData({
          ...formData,
          images: [...formData.images, ...newImages],
          mainImage: formData.mainImage || newImages[0]
        });
        toast.success(`${files.length} image(s) uploaded`);
      }
    } catch (error) {
      toast.error('Failed to upload images');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error('Variant name is required');
      return;
    }

    try {
      const variantData = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : null,
        compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
        stock: parseInt(formData.stock) || 0,
        weight: formData.weight ? parseFloat(formData.weight) : null
      };

      if (editingVariant) {
        await variantService.update(productId, editingVariant.id, variantData);
        toast.success('Variant updated successfully');
      } else {
        await variantService.create(productId, variantData);
        toast.success('Variant created successfully');
      }

      fetchVariants();
      handleCloseModal();
    } catch (error) {
      toast.error(error.message || 'Failed to save variant');
    }
  };

  const handleDelete = async (variantId) => {
    if (!window.confirm('Delete this variant?')) return;

    try {
      await variantService.delete(productId, variantId);
      toast.success('Variant deleted successfully');
      fetchVariants();
    } catch (error) {
      toast.error('Failed to delete variant');
    }
  };

  const handleSetDefault = async (variantId) => {
    try {
      await variantService.setDefault(productId, variantId);
      toast.success('Default variant updated');
      fetchVariants();
    } catch (error) {
      toast.error('Failed to set default variant');
    }
  };

  const handleStockUpdate = async (variantId, currentStock) => {
    const newStock = prompt('Enter new stock quantity:', currentStock);
    if (newStock === null) return;

    try {
      await variantService.updateStock(productId, variantId, parseInt(newStock), 'set');
      toast.success('Stock updated successfully');
      fetchVariants();
    } catch (error) {
      toast.error('Failed to update stock');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (!productId) {
    return (
      <div className="p-6 bg-white rounded-lg shadow">
        <p className="text-center text-gray-600">
          Please save the product first before adding variants
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Product Variants</h2>
          <p className="text-sm text-gray-600">Manage sizes, colors, and other variations</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          <FiPlus className="mr-2" />
          Add Variant
        </button>
      </div>

      {loading ? (
        <div className="py-8 text-center">
          <div className="w-8 h-8 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        </div>
      ) : variants.length === 0 ? (
        <div className="py-8 text-center text-gray-500">
          <FiPackage className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p>No variants yet</p>
          <button
            onClick={() => handleOpenModal()}
            className="mt-2 text-indigo-600 hover:text-indigo-700"
          >
            Add your first variant
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">
                  Variant
                </th>
                <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">
                  Attributes
                </th>
                <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">
                  Price
                </th>
                <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">
                  Stock
                </th>
                <th className="px-4 py-3 text-xs font-medium text-left text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-medium text-right text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {variants.map((variant) => (
                <tr key={variant.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center">
                      {variant.mainImage && (
                        <img
                          src={variant.mainImage}
                          alt={variant.name}
                          className="object-cover w-10 h-10 mr-3 rounded"
                        />
                      )}
                      <div>
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-900">
                            {variant.name}
                          </span>
                          {variant.isDefault && (
                            <FiStar className="w-4 h-4 ml-2 text-yellow-500 fill-current" />
                          )}
                        </div>
                        {variant.sku && (
                          <span className="text-xs text-gray-500">SKU: {variant.sku}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(variant.attributes || {}).map(([key, value]) => (
                        <span
                          key={key}
                          className="px-2 py-1 text-xs text-gray-700 bg-gray-100 rounded"
                        >
                          {key}: {value}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      {variant.price ? (
                        <>
                          <div className="font-medium text-gray-900">
                            {formatPrice(variant.price)}
                          </div>
                          {variant.compareAtPrice && (
                            <div className="text-xs text-gray-500 line-through">
                              {formatPrice(variant.compareAtPrice)}
                            </div>
                          )}
                        </>
                      ) : (
                        <span className="text-gray-500">Base price</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleStockUpdate(variant.id, variant.stock)}
                      className={`text-sm font-medium ${
                        variant.stock <= 0
                          ? 'text-red-600'
                          : variant.stock <= (variant.lowStockThreshold || 10)
                          ? 'text-yellow-600'
                          : 'text-green-600'
                      } hover:underline`}
                    >
                      {variant.stock} units
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      variant.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {variant.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {!variant.isDefault && (
                        <button
                          onClick={() => handleSetDefault(variant.id)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="Set as default"
                        >
                          <FiStar className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenModal(variant)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Edit"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(variant.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingVariant ? 'Edit Variant' : 'Add New Variant'}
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
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Variant Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Red - Large"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="PROD-001-RED-L"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Price Override
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Leave empty for base price"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Compare At Price
                  </label>
                  <input
                    type="number"
                    value={formData.compareAtPrice}
                    onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Original price"
                    step="0.01"
                  />
                </div>
              </div>

              {/* Attributes */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Attributes (Size, Color, etc)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={attributeKey}
                    onChange={(e) => setAttributeKey(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Attribute (e.g., Size)"
                  />
                  <input
                    type="text"
                    value={attributeValue}
                    onChange={(e) => setAttributeValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAttribute())}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Value (e.g., Large)"
                  />
                  <button
                    type="button"
                    onClick={handleAddAttribute}
                    className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                  >
                    <FiPlus />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(formData.attributes).map(([key, value]) => (
                    <span
                      key={key}
                      className="inline-flex items-center px-3 py-1 text-sm text-indigo-800 bg-indigo-100 rounded-full"
                    >
                      {key}: {value}
                      <button
                        type="button"
                        onClick={() => handleRemoveAttribute(key)}
                        className="ml-2 text-indigo-600 hover:text-indigo-800"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Set as Default</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  {editingVariant ? 'Update Variant' : 'Create Variant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductVariantSection;