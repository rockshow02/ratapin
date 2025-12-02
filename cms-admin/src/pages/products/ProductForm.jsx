// pages/products/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import uploadService from '../../services/uploadService';
import ProductVariantSection from '../../components/products/ProductVariantSection';
import { toast } from 'react-toastify';
import { FiSave, FiArrowLeft, FiUpload, FiX, FiImage, FiPlus, FiTrash2, FiStar, FiPackage } from 'react-icons/fi';

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      status: 'draft',
      isFeatured: false,
      price: 0,
      stock: 0,
    }
  });

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState('');
  const [features, setFeatures] = useState([]);
  const [tags, setTags] = useState([]);
  const [newFeature, setNewFeature] = useState('');
  const [newTag, setNewTag] = useState('');
  const [specifications, setSpecifications] = useState({});
  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');
  
  // Category states
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await categoryService.getAll({ status: 'active' });
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getById(id);
      const product = response.data;

      // Set form values
      Object.keys(product).forEach(key => {
        if (key !== 'images' && key !== 'features' && key !== 'tags' && key !== 'specifications') {
          setValue(key, product[key]);
        }
      });

      // Set arrays
      if (product.images) setImages(product.images);
      if (product.mainImage) setMainImage(product.mainImage);
      if (product.features) setFeatures(product.features);
      if (product.tags) setTags(product.tags);
      if (product.specifications) setSpecifications(product.specifications);
    } catch (error) {
      toast.error('Failed to fetch product');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadMultiple(files, 'product');
      
      if (response.success) {
        const newImages = response.data.map(img => img.url);
        setImages([...images, ...newImages]);
        
        // Set first image as main if no main image
        if (!mainImage && newImages.length > 0) {
          setMainImage(newImages[0]);
        }
        
        toast.success(`${files.length} image(s) uploaded successfully`);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to upload images');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index) => {
    const imageToRemove = images[index];
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    
    // If removed image was main image, set new main
    if (imageToRemove === mainImage && newImages.length > 0) {
      setMainImage(newImages[0]);
    } else if (newImages.length === 0) {
      setMainImage('');
    }
  };

  const setAsMainImage = (image) => {
    setMainImage(image);
    toast.success('Main image updated');
  };

  // Features management
  const addFeature = () => {
    if (newFeature.trim()) {
      setFeatures([...features, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  // Tags management
  const addTag = () => {
    if (newTag.trim()) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (index) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  // Specifications management
  const addSpecification = () => {
    if (newSpecKey.trim() && newSpecValue.trim()) {
      setSpecifications({
        ...specifications,
        [newSpecKey.trim()]: newSpecValue.trim()
      });
      setNewSpecKey('');
      setNewSpecValue('');
    }
  };

  const removeSpecification = (key) => {
    const newSpecs = { ...specifications };
    delete newSpecs[key];
    setSpecifications(newSpecs);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Validate category
      if (!data.category) {
        toast.error('Please select a category');
        setLoading(false);
        return;
      }

      const productData = {
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription,
        price: parseFloat(data.price) || 0,
        category: data.category,
        images: images,
        mainImage: mainImage,
        specifications: specifications,
        features: features,
        tags: tags,
        stock: parseInt(data.stock) || 0,
        sku: data.sku,
        status: data.status || 'draft',
        isFeatured: data.isFeatured || false,
        order: parseInt(data.order) || 0,
      };

      if (isEdit) {
        await productService.update(id, productData);
        toast.success('Product updated successfully');
      } else {
        await productService.create(productData);
        toast.success('Product created successfully');
      }

      navigate('/products');
    } catch (error) {
      toast.error(error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  if (isEdit && loading && !watch('name')) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/products')}
              className="text-gray-600 hover:text-gray-900"
            >
              <FiArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEdit ? 'Edit Product' : 'Add New Product'}
              </h1>
              <p className="mt-1 text-gray-600">
                {isEdit ? 'Update product information' : 'Create a new product for your catalog'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Basic Information</h2>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Product Name */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('name', { required: 'Product name is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter product name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Slug */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Slug (URL-friendly name)
              </label>
              <input
                type="text"
                {...register('slug')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="product-name-slug"
              />
              <p className="mt-1 text-xs text-gray-500">Leave empty to auto-generate from name</p>
            </div>

            {/* SKU */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                SKU
              </label>
              <input
                type="text"
                {...register('sku')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="PROD-001"
              />
            </div>

            {/* Category - Updated to Dropdown */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                {...register('category', { required: 'Category is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                disabled={loadingCategories}
              >
                <option value="">
                  {loadingCategories ? 'Loading categories...' : 'Select a category'}
                </option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
              {!loadingCategories && categories.length === 0 && (
                <p className="mt-1 text-xs text-amber-600">
                  No categories available. Please create categories first.
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                {...register('status')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Price (IDR)
              </label>
              <input
                type="number"
                step="0.01"
                {...register('price')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            {/* Stock */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Stock
              </label>
              <input
                type="number"
                {...register('stock')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            {/* Order (for sorting) */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Display Order
              </label>
              <input
                type="number"
                {...register('order')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0"
              />
              <p className="mt-1 text-xs text-gray-500">Lower numbers appear first</p>
            </div>

            {/* Featured */}
            <div className="flex items-center">
              <input
                type="checkbox"
                {...register('isFeatured')}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <label className="block ml-2 text-sm text-gray-700">
                Mark as Featured Product
              </label>
            </div>

            {/* Short Description */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Short Description
              </label>
              <textarea
                {...register('shortDescription')}
                rows="2"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Brief product description..."
              ></textarea>
            </div>

            {/* Full Description */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Full Description
              </label>
              <textarea
                {...register('description')}
                rows="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Detailed product description..."
              ></textarea>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Product Images</h2>

          {/* Upload Button */}
          <div className="mb-4">
            <label className="flex items-center justify-center w-full px-4 py-6 transition-colors border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500">
              <div className="text-center">
                <FiUpload className="w-12 h-12 mx-auto text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  {uploadingImage ? 'Uploading...' : 'Click to upload images'}
                </p>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="hidden"
              />
            </label>
          </div>

          {/* Image Preview */}
          {images.length > 0 && (
            <div>
              <p className="mb-3 text-sm text-gray-600">Click on image to set as main product image</p>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image}
                      alt={`Product ${index + 1}`}
                      className={`w-full h-32 object-cover rounded-lg cursor-pointer ${
                        image === mainImage ? 'ring-4 ring-indigo-500' : ''
                      }`}
                      onClick={() => setAsMainImage(image)}
                    />
                    {image === mainImage && (
                      <div className="absolute flex items-center px-2 py-1 text-xs font-semibold text-white bg-indigo-600 rounded top-2 left-2">
                        <FiStar className="mr-1" /> Main
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute p-1 text-white transition-opacity bg-red-500 rounded-full opacity-0 top-2 right-2 group-hover:opacity-100"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {images.length === 0 && (
            <div className="py-8 text-center text-gray-500">
              <FiImage className="w-12 h-12 mx-auto text-gray-300" />
              <p className="mt-2">No images uploaded yet</p>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Product Features</h2>
          
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
              placeholder="Add a feature..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addFeature}
              className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              <FiPlus />
            </button>
          </div>

          {features.length > 0 && (
            <div className="space-y-2">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <span className="text-sm text-gray-700">• {feature}</span>
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Tags</h2>
          
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              placeholder="Add a tag..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addTag}
              className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              <FiPlus />
            </button>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 text-sm text-indigo-800 bg-indigo-100 rounded-full"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(index)}
                    className="ml-2 text-indigo-600 hover:text-indigo-800"
                  >
                    <FiX className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Specifications */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Specifications</h2>
          
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newSpecKey}
              onChange={(e) => setNewSpecKey(e.target.value)}
              placeholder="Spec name (e.g., Weight)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <input
              type="text"
              value={newSpecValue}
              onChange={(e) => setNewSpecValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecification())}
              placeholder="Value (e.g., 1kg)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addSpecification}
              className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              <FiPlus />
            </button>
          </div>

          {Object.keys(specifications).length > 0 && (
            <div className="space-y-2">
              {Object.entries(specifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex-1">
                    <span className="font-medium text-gray-700">{key}:</span>
                    <span className="ml-2 text-gray-600">{value}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSpecification(key)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="p-6 bg-white rounded-lg shadow">
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="px-6 py-2 text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-2 text-white transition-colors bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiSave className="mr-2" />
              {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </div>
      </form>

      {/* Product Variants Section - Only show after product is created */}
      {isEdit && id ? (
        <ProductVariantSection productId={id} />
      ) : (
        <div className="p-6 border border-blue-200 rounded-lg shadow bg-blue-50">
          <div className="flex items-start">
            <FiPackage className="w-6 h-6 mt-1 mr-3 text-blue-600" />
            <div>
              <h3 className="mb-2 text-lg font-semibold text-blue-900">Product Variants</h3>
              <p className="text-blue-700">
                Save this product first to add variants (size, color, etc). 
                You can create variants after the product is saved.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductForm;