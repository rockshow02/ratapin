// pages/categories/CategoryForm.jsx - NOT NEEDED
// CategoryList sudah include form dalam modal
// File ini bisa dihapus atau dijadikan backup

import React from 'react';
import { useNavigate } from 'react-router-dom';

const CategoryForm = () => {
  const navigate = useNavigate();

  // Redirect to category list since form is in modal
  React.useEffect(() => {
    navigate('/categories');
  }, [navigate]);

  return null;
};

export default CategoryForm;