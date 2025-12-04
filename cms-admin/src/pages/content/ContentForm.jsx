// pages/content/ContentForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import contentService from '../../services/contentService';
import uploadService from '../../services/uploadService';
import { toast } from 'react-toastify';
import { FiSave, FiArrowLeft, FiUpload, FiX, FiImage } from 'react-icons/fi';

const ContentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [images, setImages] = useState([]);

  const watchSection = watch('section');

  useEffect(() => {
    if (isEdit) {
      fetchContent();
    }
  }, [id]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const response = await contentService.getById(id);
      const content = response.data;

      // Set form values
      setValue('section', content.section);
      setValue('title', content.title);
      setValue('subtitle', content.subtitle);
      setValue('description', content.description);
      setValue('status', content.status);
      
      // Set images
      if (content.images && content.images.length > 0) {
        setImages(content.images);
      }
    } catch (error) {
      toast.error('Failed to fetch content');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const handleImageUpload = async (e) => {
  //   const files = e.target.files;
  //   if (!files || files.length === 0) return;

  //   try {
  //     setUploadingImage(true);
  //     const response = await uploadService.uploadMultiple(files, 'content');
      
  //     if (response.success) {
  //       const newImages = response.files.map(img => img.url);
  //       setImages([...images, ...newImages]);
  //       toast.success(`${files.length} image(s) uploaded successfully`);
  //     }
  //   } catch (error) {
  //     toast.error(error.message || 'Failed to upload images');
  //   } finally {
  //     setUploadingImage(false);
  //   }
  // };


  const handleImageUpload = async (e) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      try {
        setUploadingImage(true);
        const response = await uploadService.uploadMultiple(files, 'content');

        if (response.success) {
          const newImages = response.files.map(img => img.url);
          setImages([...images, ...newImages]);
          toast.success(`${files.length} image(s) uploaded successfully`);
        }
      } catch (error) {
        toast.error(error.message || 'Failed to upload images');
      } finally {
        setUploadingImage(false);
      }
    };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const contentData = {
        section: data.section,
        title: data.title,
        subtitle: data.subtitle,
        description: data.description,
        images: images,
        status: data.status || 'draft',
        content: {
          // Bisa tambahkan data custom lainnya
        }
      };

      if (isEdit) {
        await contentService.update(id, contentData);
        toast.success('Content updated successfully');
      } else {
        await contentService.create(contentData);
        toast.success('Content created successfully');
      }

      navigate('/content');
    } catch (error) {
      toast.error(error.message || 'Failed to save content');
    } finally {
      setLoading(false);
    }
  };

  if (isEdit && loading && !watchSection) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading content...</p>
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
              onClick={() => navigate('/content')}
              className="text-gray-600 hover:text-gray-900"
            >
              <FiArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEdit ? 'Edit Content' : 'Create Content'}
              </h1>
              <p className="mt-1 text-gray-600">
                {isEdit ? 'Update your content information' : 'Add new content to your website'}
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
            {/* Section */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Section <span className="text-red-500">*</span>
              </label>
              <select
                {...register('section', { required: 'Section is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select Section</option>
                <option value="home">Home</option>
                <option value="about">About</option>
                <option value="contact">Contact</option>
                <option value="footer">Footer</option>
                <option value="header">Header</option>
              </select>
              {errors.section && (
                <p className="mt-1 text-sm text-red-600">{errors.section.message}</p>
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
              </select>
            </div>

            {/* Title */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Title
              </label>
              <input
                type="text"
                {...register('title')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter title"
              />
            </div>

            {/* Subtitle */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Subtitle
              </label>
              <input
                type="text"
                {...register('subtitle')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter subtitle"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                {...register('description')}
                rows="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter description"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Images</h2>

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
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`Preview ${index + 1}`}
                    className="object-cover w-full h-32 rounded-lg"
                    onError={(e) => {
                      console.error('Failed to load image:', image);
                      e.target.src = 'https://via.placeholder.com/150?text=Image+Error';
                    }}
                  />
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
          )}

          {images.length === 0 && (
            <div className="py-8 text-center text-gray-500">
              <FiImage className="w-12 h-12 mx-auto text-gray-300" />
              <p className="mt-2">No images uploaded yet</p>
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="p-6 bg-white rounded-lg shadow">
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/content')}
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
              {loading ? 'Saving...' : (isEdit ? 'Update Content' : 'Create Content')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ContentForm;