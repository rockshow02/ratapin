// pages/products/ProductForm.jsx - FIXED VERSION (Variant modal + productId)
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import productService from '../../services/productService';
import variantService from '../../services/variantService';
import categoryService from '../../services/categoryService';
import uploadService from '../../services/uploadService';
import { getImageUrl } from '../../services/api';
import { toast } from 'react-toastify';
import { 
  FiSave, FiArrowLeft, FiUpload, FiX, FiStar, FiPlus, FiEdit2, FiTrash2 
} from 'react-icons/fi';
import ProductVariantForm from '../../components/products/ProductVariantForm';

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const productId = id ? parseInt(id) : null;
  const isEdit = !!productId;

  const { register, handleSubmit, setValue, getValues, watch, formState: { errors } } = useForm({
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

  // Variant state
  const [variants, setVariants] = useState([]);
  const [loadingVariants, setLoadingVariants] = useState(false);
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);

  // The product may load before the category options do; re-apply the selected
  // category once the <option>s exist, otherwise the select stays blank.
  useEffect(() => {
    const current = getValues('category');
    if (current && categories.length) setValue('category', current);
  }, [categories]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load initial data
  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchProduct();
      fetchVariants();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll({ status: 'active' });
      setCategories(response.data || []);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getById(productId);
      const product = response.data;

      Object.keys(product).forEach(key => {
        if (key !== 'images' && key !== 'mainImage') {
          setValue(key, product[key]);
        }
      });

      if (product.images) setImages(product.images);
      if (product.mainImage) setMainImage(product.mainImage);

    } catch (error) {
      toast.error('Failed to fetch product');
    } finally {
      setLoading(false);
    }
  };

  // const fetchVariants = async () => {
  //   try {
  //     setLoadingVariants(true);
  //     const response = await variantService.getByProduct(productId);
  //     setVariants(response.data || []);
  //   } catch (error) {
  //     toast.error('Failed to load variants');
  //     setVariants([]);
  //   } finally {
  //     setLoadingVariants(false);
  //   }
  // };

  // Terbaru
  const fetchVariants = async () => {
      try {
        setLoadingVariants(true);
        
        const response = await variantService.getByProduct(productId);

        const items = response?.data?.data || []; // FIXED

        setVariants(items);

      } catch (error) {
        toast.error('Failed to load variants');
        setVariants([]);
      } finally {
        setLoadingVariants(false);
      }
    };

  // image upload
  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files.length) return;

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadMultiple(files, 'products');

      if (response.success) {
        const urls = response.files.map(f => f.url);
        const updated = [...images, ...urls];
        setImages(updated);
        if (!mainImage && urls.length > 0) setMainImage(urls[0]);
      }
      toast.success(`${files.length} images uploaded`);
    } catch (error) {
      toast.error('Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index) => {
    const toRemove = images[index];
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);

    if (toRemove === mainImage && updated.length > 0) {
      setMainImage(updated[0]);
    }
  };

  // ==========================
  // VARIANT HANDLING
  // ==========================

  const handleAddVariant = () => {
    if (!isEdit) {
      toast.warning('Save product first before adding variants.');
      return;
    }
    setEditingVariant(null);
    setShowVariantForm(true);
  };

  const handleEditVariant = (variant) => {
    setEditingVariant(variant);
    setShowVariantForm(true);
  };

  const handleSaveVariant = async (variantData) => {
    try {
      const finalData = {
        ...variantData,
        productId: productId
      };

      if (editingVariant) {
        await variantService.update(productId, editingVariant.id, finalData);
        toast.success('Variant updated successfully');
      } else {
        await variantService.create(productId, finalData);
        toast.success('Variant created successfully');
      }

      fetchVariants();
      setShowVariantForm(false);
      setEditingVariant(null);
      
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save variant');
    }
  };

  const handleDeleteVariant = async (variantId) => {
    if (!window.confirm('Delete this variant?')) return;

    try {
      await variantService.delete(productId, variantId);
      toast.success('Variant deleted');
      fetchVariants();
    } catch (error) {
      toast.error('Failed to delete variant');
    }
  };

  // ==========================
  // SAVE PRODUCT
  // ==========================

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const productData = {
        ...data,
        price: parseFloat(data.price),
        stock: parseInt(data.stock),
        images,
        mainImage,
        order: parseInt(data.order) || 0,
      };

      if (isEdit) {
        await productService.update(productId, productData);
        toast.success('Product updated');
        navigate('/products');
      } else {
        const res = await productService.create(productData);
        toast.success('Product created — now add variants');
        navigate(`/products/edit/${res.data.id}`);
      }

    } catch (error) {
      toast.error(error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // UI RENDER
  // ==========================

  if (isEdit && loading && !watch('name')) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div>
          <div className="w-10 h-10 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-3 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/products')}>
            <FiArrowLeft className="w-6 h-6 text-gray-600 hover:text-gray-900" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">
              {isEdit ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-gray-600">
              {isEdit ? 'Update product & manage variants' : 'Create a new product'}
            </p>
          </div>
        </div>
      </div>

      {/* FORM START */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* BASIC INFO */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold">Basic Information</h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label>Product Name *</label>
              <input
                {...register('name', { required: 'Required' })}
                className="w-full p-2 border rounded"
              />
              {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label>Slug</label>
              <input {...register('slug')} className="w-full p-2 border rounded" />
            </div>

            <div>
              <label>SKU</label>
              <input {...register('sku')} className="w-full p-2 border rounded" />
            </div>

            <div>
              <label>Category *</label>
              <select {...register('category', { required: 'Required' })} className="w-full p-2 border rounded">
                <option value="">-- Select Category --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label>Status</label>
              <select {...register('status')} className="w-full p-2 border rounded">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label>Price</label>
              <input type="number" {...register('price')} className="w-full p-2 border rounded" />
            </div>

            <div>
              <label>Stock</label>
              <input type="number" {...register('stock')} className="w-full p-2 border rounded" />
            </div>
          </div>
        </div>

        {/* IMAGES */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold">Images</h2>

          <label className="flex items-center justify-center w-full p-6 border-2 border-dashed rounded cursor-pointer">
            <FiUpload className="mr-2" />
            Upload Images
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-4 mt-4 md:grid-cols-4">
              {images.map((img, index) => (
                <div key={index} className="relative">
                  <img
                    src={getImageUrl(img)}
                    className={`w-full h-32 object-cover rounded cursor-pointer ${img === mainImage ? 'ring-4 ring-indigo-500' : ''}`}
                    onClick={() => setMainImage(img)}
                  />
                  <button
                    className="absolute p-1 text-white bg-red-500 rounded-full top-2 right-2"
                    onClick={() => removeImage(index)}
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* VARIANTS */}
        {isEdit && (
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">Product Variants</h2>
                <p className="text-sm text-gray-600">Manage multiple versions</p>
              </div>

              <button
                type="button"
                className="flex items-center px-4 py-2 text-white bg-indigo-600 rounded"
                onClick={handleAddVariant}
              >
                <FiPlus className="mr-2" /> Add Variant
              </button>
            </div>

            {loadingVariants ? (
              <p>Loading variants...</p>
            ) : variants.length === 0 ? (
              <p>No variants yet.</p>
            ) : (
              <div className="space-y-3">
                {variants.map(v => (
                  <div key={v.id} className="flex items-center justify-between p-4 border rounded">
                    <div className="flex items-center gap-4">
                      {v.image && (
                        <img src={getImageUrl(v.image)} className="object-cover w-16 h-16 rounded" />
                      )}
                      <div>
                        <h3>{v.name}</h3>
                        <p className="text-sm text-gray-600">
                          Rp {parseInt(v.price)?.toLocaleString('id-ID')} • Stock: {v.stock} • SKU: {v.sku}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => handleEditVariant(v)} className="p-2 text-indigo-600">
                        <FiEdit2 />
                      </button>
                      <button onClick={() => handleDeleteVariant(v.id)} className="p-2 text-red-600">
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FOOTER */}
        <div className="flex justify-end gap-4 p-6 bg-white rounded-lg shadow">
          <button type="button" onClick={() => navigate('/products')} className="px-6 py-2 border rounded">
            Cancel
          </button>
          <button type="submit" className="px-6 py-2 text-white bg-indigo-600 rounded">
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>

      {/* VARIANT MODAL */}
      {showVariantForm && (
        <ProductVariantForm
          variant={editingVariant}
          productId={productId}
          onSave={handleSaveVariant}
          onCancel={() => {
            setShowVariantForm(false);
            setEditingVariant(null);
          }}
          onDelete={editingVariant ? () => handleDeleteVariant(editingVariant.id) : null}
          isEdit={!!editingVariant}
        />
      )}
    </div>
  );
};

export default ProductForm;
