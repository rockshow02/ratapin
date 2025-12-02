// components/products/CategorySelector.jsx
import React, { useState, useEffect } from 'react';
import productService from '../../services/productService';

const CategorySelector = ({ value, onChange }) => {
  const [categories, setCategories] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [inputValue, setInputValue] = useState(value || '');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  const fetchCategories = async () => {
    try {
      const response = await productService.getAll();
      // Extract unique categories
      const uniqueCategories = [...new Set(
        response.data
          .map(p => p.category)
          .filter(c => c && c.trim() !== '')
      )];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    setShowSuggestions(true);
  };

  const selectCategory = (category) => {
    setInputValue(category);
    onChange(category);
    setShowSuggestions(false);
  };

  const filteredCategories = categories.filter(cat =>
    cat.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="relative">
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        placeholder="Select or create category"
      />

      {showSuggestions && filteredCategories.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filteredCategories.map((category, index) => (
            <div
              key={index}
              onClick={() => selectCategory(category)}
              className="px-4 py-2 cursor-pointer hover:bg-indigo-50 transition-colors"
            >
              {category}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategorySelector;
