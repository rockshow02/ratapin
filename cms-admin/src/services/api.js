// services/api.js - FIXED WITH IMAGE URL HELPER
import axios from 'axios';

// Use proxy instead of full URL when in development
const API_URL = process.env.REACT_APP_API_URL || '/api';

console.log('🔗 API Base URL:', API_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor - tambahkan token ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request for debugging
    console.log(`➡️ ${config.method.toUpperCase()} ${config.url}`);
    
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.method.toUpperCase()} ${response.config.url} - ${response.status}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error(`❌ Response error: ${error.response.status}`, error.response.data);
      
      if (error.response.status === 401) {
        // Unauthorized - redirect to login
        console.warn('⚠️ Unauthorized - redirecting to login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('❌ No response from server:', error.request);
      return Promise.reject({
        success: false,
        message: 'No response from server. Please check your connection.',
      });
    } else {
      // Something else happened
      console.error('❌ Request setup error:', error.message);
      return Promise.reject({
        success: false,
        message: error.message,
      });
    }
  }
);

// ============================================================
// 🖼️ IMAGE URL HELPER - CRITICAL FOR IMAGE LOADING
// ============================================================

/**
 * Convert relative/absolute image paths to full URLs
 * @param {string} url - Image URL from backend
 * @returns {string|null} - Full image URL
 */
export const getImageUrl = (url) => {
  if (!url) {
    console.warn('⚠️ getImageUrl: No URL provided');
    return null;
  }
  
  // If already full URL (http:// or https://), return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    console.log('📸 Full URL already:', url);
    return url;
  }
  
  // If relative path, construct full URL
  // Since we're using proxy, we need to use the actual backend URL
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
  
  // Ensure URL starts with /
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  const fullUrl = `${backendUrl}${normalizedUrl}`;
  
  console.log('📸 Converted image URL:', {
    original: url,
    normalized: normalizedUrl,
    full: fullUrl
  });
  
  return fullUrl;
};

export default api;