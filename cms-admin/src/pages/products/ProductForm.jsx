// pages/products/ProductForm.jsx - FIXED IMAGE DISPLAY
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import uploadService from '../../services/uploadService';
import { getImageUrl } from '../../services/api'; // IMPORT HELPER
import { toast } from 'react-toastify';
import { FiSave, FiArrowLeft, FiUpload, FiX, FiImage, FiStar } from 'react-icons/fi';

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
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll({ status: 'active' });
      setCategories(response.data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getById(id);
      const product = response.data;

      // Set form values
      Object.keys(product).forEach(key => {
        if (key !== 'images' && key !== 'mainImage') {
          setValue(key, product[key]);
        }
      });

      // Set images - ensure proper URLs
      if (product.images && Array.isArray(product.images)) {
        console.log('📸 Loaded product images:', product.images);
        setImages(product.images);
      }
      if (product.mainImage) {
        console.log('📸 Loaded main image:', product.mainImage);
        setMainImage(product.mainImage);
      }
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
      console.log('📤 Uploading', files.length, 'files...');
      
      const response = await uploadService.uploadMultiple(files, 'products');
      
      console.log('✅ Upload response:', response);
      
      if (response.success && response.files) {
        const newImageUrls = response.files.map(img => img.url);
        
        console.log('📸 New image URLs:', newImageUrls);
        
        const updatedImages = [...images, ...newImageUrls];
        setImages(updatedImages);
        
        if (!mainImage && newImageUrls.length > 0) {
          setMainImage(newImageUrls[0]);
          console.log('📸 Set main image:', newImageUrls[0]);
        }
        
        toast.success(`${files.length} image(s) uploaded successfully`);
      }
    } catch (error) {
      console.error('❌ Upload error:', error);
      toast.error(error.message || 'Failed to upload images');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index) => {
    const imageToRemove = images[index];
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    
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

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (!data.category) {
        toast.error('Please select a category');
        setLoading(false);
        return;
      }

      console.log('💾 Saving product with images:', images);
      console.log('💾 Main image:', mainImage);

      const productData = {
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription,
        price: parseFloat(data.price) || 0,
        category: data.category,
        images: images,
        mainImage: mainImage,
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
      console.error('❌ Save error:', error);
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
                {isEdit ? 'Update product information' : 'Create a new product'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Basic Information</h2>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register('name', { required: 'Product name is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter product name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Slug</label>
              <input
                type="text"
                {...register('slug')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="product-slug"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">SKU</label>
              <input
                type="text"
                {...register('sku')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="PROD-001"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                {...register('category', { required: 'Category is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Status</label>
              <select
                {...register('status')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Price (IDR)</label>
              <input
                type="number"
                step="0.01"
                {...register('price')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Stock</label>
              <input
                type="number"
                {...register('stock')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Images - FIXED */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Product Images</h2>

          <div className="mb-4">
            <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500">
              <div className="text-center">
                <FiUpload className="w-12 h-12 mx-auto text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  {uploadingImage ? 'Uploading...' : 'Click to upload images'}
                </p>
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

          {images.length > 0 && (
            <div>
              <p className="mb-3 text-sm text-gray-600">Click image to set as main</p>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {images.map((imageUrl, index) => {
                  // Use helper function to ensure full URL
                  const fullImageUrl = getImageUrl(imageUrl);
                  
                  return (
                    <div key={index} className="relative group">
                      <img
                        src={fullImageUrl}
                        alt={`Product ${index + 1}`}
                        className={`w-full h-32 object-cover rounded-lg cursor-pointer ${
                          imageUrl === mainImage ? 'ring-4 ring-indigo-500' : ''
                        }`}
                        onClick={() => setAsMainImage(imageUrl)}
                        onError={(e) => {
                          console.error('❌ Failed to load:', fullImageUrl);
                          e.target.src = 'https://via.placeholder.com/150?text=Error';
                        }}
                      />
                      {imageUrl === mainImage && (
                        <div className="absolute flex items-center px-2 py-1 text-xs font-semibold text-white bg-indigo-600 rounded top-2 left-2">
                          <FiStar className="mr-1" /> Main
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute p-1 text-white bg-red-500 rounded-full opacity-0 top-2 right-2 group-hover:opacity-100"
                      >
                        <FiX />
                      </button>
                    </div>
                  );
                })}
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

        {/* Submit */}
        <div className="p-6 bg-white rounded-lg shadow">
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              <FiSave className="mr-2" />
              {loading ? 'Saving...' : (isEdit ? 'Update' : 'Create')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;