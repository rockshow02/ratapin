// components/products/SpecificationsBuilder.jsx
import React from 'react';
import { FiPlus, FiX } from 'react-icons/fi';

const SpecificationsBuilder = ({ specifications, setSpecifications }) => {
  const addSpecification = () => {
    setSpecifications([
      ...specifications,
      { key: '', value: '' }
    ]);
  };

  const removeSpecification = (index) => {
    const newSpecs = specifications.filter((_, i) => i !== index);
    setSpecifications(newSpecs);
  };

  const updateSpecification = (index, field, value) => {
    const newSpecs = [...specifications];
    newSpecs[index][field] = value;
    setSpecifications(newSpecs);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Specifications</h3>
        <button
          type="button"
          onClick={addSpecification}
          className="flex items-center text-sm text-indigo-600 hover:text-indigo-700"
        >
          <FiPlus className="mr-1" />
          Add Specification
        </button>
      </div>

      <div className="space-y-3">
        {specifications.map((spec, index) => (
          <div key={index} className="flex gap-3">
            <input
              type="text"
              value={spec.key}
              onChange={(e) => updateSpecification(index, 'key', e.target.value)}
              placeholder="Specification name (e.g., Weight)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <input
              type="text"
              value={spec.value}
              onChange={(e) => updateSpecification(index, 'value', e.target.value)}
              placeholder="Value (e.g., 500g)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => removeSpecification(index)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        ))}

        {specifications.length === 0 && (
          <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
            <p>No specifications added yet</p>
            <button
              type="button"
              onClick={addSpecification}
              className="mt-2 text-indigo-600 hover:text-indigo-700"
            >
              Add your first specification
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpecificationsBuilder;
