// components/products/ProductVariantForm.jsx
import React, { useState } from "react";
import { FiX, FiPlus, FiTrash2, FiUpload } from "react-icons/fi";
import uploadService from "../../services/uploadService";
import { getImageUrl } from "../../services/api";
import { toast } from "react-toastify";

const ProductVariantForm = ({
  variant,
  productId,
  onSave,
  onCancel,
  onDelete,
  isEdit,
}) => {
  // Variant data is saved as mainImage + attributes{...}; read it back from the same places.
  const attrs = variant?.attributes || {};
  const [formData, setFormData] = useState({
    name: variant?.name || "",
    sku: variant?.sku || "",
    price: variant?.price || "",
    stock: variant?.stock || 0,
    description: attrs.description || variant?.description || "",
    image: variant?.mainImage || variant?.image || "",
    status: variant?.status || (variant?.isActive === false ? "inactive" : "active"),
    features: attrs.features || variant?.features || [],
    specifications: attrs.specifications || variant?.specifications || {},
    colors: attrs.colors || variant?.colors || [],
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [newFeature, setNewFeature] = useState("");
  const [newSpecKey, setNewSpecKey] = useState("");
  const [newSpecValue, setNewSpecValue] = useState("");
  const [newColor, setNewColor] = useState({ name: "", hex: "#000000" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /* ---------------------- IMAGE UPLOAD ---------------------- */
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadMultiple([file], "products");

      if (response.success && response.files?.[0]) {
        setFormData((prev) => ({ ...prev, image: response.files[0].url }));
        toast.success("Image uploaded");
      }
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  /* ---------------------- FEATURES ---------------------- */
  const addFeature = () => {
    if (!newFeature.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, newFeature.trim()],
    }));
    setNewFeature("");
  };

  const removeFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  /* ---------------------- SPECS ---------------------- */
  const addSpecification = () => {
    if (!newSpecKey.trim() || !newSpecValue.trim()) return;

    setFormData((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [newSpecKey.trim()]: newSpecValue.trim(),
      },
    }));

    setNewSpecKey("");
    setNewSpecValue("");
  };

  const removeSpecification = (key) => {
    const { [key]: removed, ...rest } = formData.specifications;
    setFormData((prev) => ({ ...prev, specifications: rest }));
  };

  /* ---------------------- COLORS w/ PICKER ---------------------- */
  const addColor = () => {
    if (!newColor.name.trim()) return;
    setFormData((prev) => ({
      ...prev,
      colors: [...prev.colors, { ...newColor }],
    }));
    setNewColor({ name: "", hex: "#000000" });
  };

  const removeColor = (index) => {
    setFormData((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));
  };

  /* ---------------------- SUBMIT ---------------------- */
  // ProductVariantForm.jsx - FIXED SUBMIT HANDLER

/* ---------------------- SUBMIT ---------------------- */
const handleSubmit = (e) => {
  e.preventDefault();

  if (!formData.name.trim()) {
    toast.error("Variant name is required");
    return;
  }

  // Transform data to match ProductVariant model
  const dataToSave = {
    // Basic info
    name: formData.name.trim(),
    sku: formData.sku?.trim() || null,
    
    // Pricing
    price: parseFloat(formData.price) || null,
    compareAtPrice: variant?.compareAtPrice ?? null,
    
    // Stock
    stock: parseInt(formData.stock) || 0,
    lowStockThreshold: variant?.lowStockThreshold ?? 10,
    
    // Images
    mainImage: formData.image || null,
    images: formData.image ? [formData.image] : [],
    
    // Attributes (JSON field in database)
    attributes: {
      description: formData.description?.trim() || "",
      features: formData.features || [],
      specifications: formData.specifications || {},
      colors: formData.colors || [],
    },
    
    // Status
    isActive: formData.status === "active",
    isDefault: variant?.isDefault ?? false,
    order: variant?.order ?? 0,
    
    // Weight & Dimensions (optional)
    weight: variant?.weight ?? null,
    dimensions: variant?.dimensions ?? {},
  };

  console.log("Submitting variant data:", dataToSave);
  onSave(dataToSave);
};

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center backdrop-blur-sm bg-black/60">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white/95 border border-indigo-300 shadow-2xl rounded-2xl">
        <form onSubmit={handleSubmit}>
          {/* HEADER */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white border-b border-indigo-200">
            <h3 className="text-xl font-bold text-gray-900">
              {isEdit ? "Edit Variant" : "Add New Variant"}
            </h3>
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-800"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* BASIC INFO */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block mb-1 font-medium text-gray-700">
                  Variant Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 transition-all border border-indigo-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  SKU
                </label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Price (IDR)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Stock
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1 font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* IMAGE UPLOAD */}
            <div>
              <label className="block mb-1 font-medium text-gray-700">
                Variant Image
              </label>

              <div className="flex items-center gap-4">
                {formData.image && (
                  <img
                    src={getImageUrl(formData.image)}
                    alt="Variant"
                    className="object-cover w-24 h-24 border border-indigo-300 rounded-lg shadow-sm"
                  />
                )}

                <label className="flex items-center justify-center w-full py-3 border-2 border-indigo-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500">
                  <FiUpload className="w-5 h-5 mr-2" />
                  {uploadingImage ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
              </div>
            </div>

            {/* FEATURES */}
            <div>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  placeholder="Add feature..."
                  className="flex-1 px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={addFeature}
                  className="px-4 py-2 text-white transition-all bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  <FiPlus />
                </button>
              </div>

              <div className="space-y-2">
                {formData.features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50"
                  >
                    <span>{feature}</span>
                    <button
                      type="button"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => removeFeature(index)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* SPECS */}
            <div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  type="text"
                  value={newSpecKey}
                  onChange={(e) => setNewSpecKey(e.target.value)}
                  placeholder="Spec Key"
                  className="px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSpecValue}
                    onChange={(e) => setNewSpecValue(e.target.value)}
                    placeholder="Spec Value"
                    className="flex-1 px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={addSpecification}
                    className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                  >
                    <FiPlus />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {Object.entries(formData.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50"
                  >
                    <span>
                      <strong>{key}:</strong> {value}
                    </span>
                    <button
                      type="button"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => removeSpecification(key)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* COLORS */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Available Colors
              </label>

              <div className="grid grid-cols-2 gap-3 mb-2">
                <input
                  type="text"
                  value={newColor.name}
                  onChange={(e) =>
                    setNewColor((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Color name"
                  className="px-4 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={newColor.hex}
                    onChange={(e) =>
                      setNewColor((prev) => ({ ...prev, hex: e.target.value }))
                    }
                    className="h-10 p-0 border border-indigo-300 rounded-lg cursor-pointer w-14"
                  />
                  <button
                    type="button"
                    onClick={addColor}
                    className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                  >
                    <FiPlus />
                  </button>
                </div>
              </div>

              {/* LIST COLORS */}
              <div className="flex flex-wrap gap-3">
                {formData.colors.map((color, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50"
                  >
                    <div
                      className="w-6 h-6 border rounded"
                      style={{ backgroundColor: color.hex }}
                    ></div>
                    <span>{color.name}</span>
                    <button
                      type="button"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => removeColor(index)}
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="sticky bottom-0 flex items-center justify-between px-6 py-4 bg-white border-t border-indigo-200">
            {isEdit && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Delete Variant
              </button>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 transition-all bg-gray-100 border rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2 text-white transition-all bg-indigo-600 rounded-lg shadow hover:bg-indigo-700 hover:shadow-lg"
              >
                {isEdit ? "Update" : "Create"} Variant
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductVariantForm;
