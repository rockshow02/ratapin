// src/services/api/cms.js - UPDATED WITH HOME SLIDES
const API_BASE = process.env.NEXT_PUBLIC_CMS_API_URL || 'http://localhost:5000/api';

class CMSApi {
  constructor() {
    this.baseURL = API_BASE;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      console.log(`📡 Fetching: ${url}`);
      
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        // Add cache control for ISR
        next: options.revalidate ? { revalidate: options.revalidate } : undefined,
      });

      console.log(`📊 Response status: ${response.status} for ${endpoint}`);

      if (!response.ok) {
        let errorDetail = response.statusText;
        try {
          const errorData = await response.json();
          errorDetail = errorData.message || errorData.error || response.statusText;
          console.error(`❌ API Error Details:`, errorData);
        } catch (e) {
          // Response is not JSON
        }
        
        throw new Error(`HTTP ${response.status}: ${errorDetail}`);
      }

      const data = await response.json();
      console.log(`✅ Success: ${endpoint}`, data.success ? 'OK' : 'Failed');
      return data;
    } catch (error) {
      console.error(`❌ CMS API Error [${endpoint}]:`, error.message);
      return { success: false, data: null, error: error.message };
    }
  }

  // ============================================
  // HOME SLIDES (untuk carousel homepage)
  // ============================================
  
  /**
   * Get published home slides ordered by 'order' field
   * Returns slides from /content/home-slides endpoint
   */
  async getHomeSlides() {
    return this.request('/content/home-slides', { revalidate: 60 });
  }

  // ============================================
  // PRODUCTS
  // ============================================
  async getProducts(params = {}) {
    const query = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 100,
      category: params.category || '',
      status: 'published',
    }).toString();
    
    return this.request(`/products?${query}`, { revalidate: 3600 });
  }

  async getProductById(id) {
    return this.request(`/products/${id}`, { revalidate: 3600 });
  }

  async getProductsByCategory(categorySlug) {
    return this.request(`/products/category/${categorySlug}`, { revalidate: 3600 });
  }

  // ============================================
  // CATEGORIES
  // ============================================
  async getCategories() {
    return this.request('/categories?status=active', { revalidate: 3600 });
  }

  async getCategoryBySlug(slug) {
    return this.request(`/categories/slug/${slug}`, { revalidate: 3600 });
  }

  // ============================================
  // PRODUCT VARIANTS
  // ============================================
  async getVariantsByProduct(productId) {
    return this.request(`/product-variants/product/${productId}`, { revalidate: 3600 });
  }

  // ============================================
  // CONTENT (About, Contact, etc)
  // ============================================
  async getContent(type) {
    return this.request(`/content?type=${type}&status=published`, { revalidate: 3600 });
  }

  async getContentBySlug(slug) {
    return this.request(`/content/slug/${slug}`, { revalidate: 3600 });
  }

  // ============================================
  // SETTINGS (Site settings, contact info)
  // ============================================
  async getSettings() {
    return this.request('/settings', { revalidate: 3600 });
  }

  // ============================================
  // MEDIA
  // ============================================
  getMediaUrl(path) {
    if (!path) return '/images/placeholder.png';
    
    // Already full URL
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    
    // Handle uploads path (most common)
    if (path.startsWith('/uploads')) {
      const baseWithoutApi = this.baseURL.replace('/api', '');
      return `${baseWithoutApi}${path}`;
    }
    
    // Handle relative paths
    const baseWithoutApi = this.baseURL.replace('/api', '');
    return `${baseWithoutApi}${path.startsWith('/') ? path : '/' + path}`;
  }
}

export const cmsApi = new CMSApi();

// ============================================
// HELPER FUNCTIONS untuk mapping data
// ============================================

/**
 * Map home slide data from CMS to HomeSection format
 */
export const mapHomeSlideData = (slide) => {
  if (!slide) return null;

  // Get product link if productId exists in content
  let productLink = null;
  if (slide.content && slide.content.productId) {
    productLink = `/products/${slide.content.productId}`;
  }

  // Use buttonLink from content, or product link, or default
  const link = slide.content?.buttonLink || productLink || '#';
  const buttonText = slide.content?.buttonText || 'Learn More';

  // Get first image and convert to full URL
  const firstImage = slide.images && slide.images.length > 0 ? slide.images[0] : null;
  const imageUrl = firstImage ? cmsApi.getMediaUrl(firstImage) : '/images/placeholder.png';

  console.log('🖼️  Mapping slide:', slide.title);
  console.log('   Image path:', firstImage);
  console.log('   Full URL:', imageUrl);

  return {
    title: slide.title || 'Untitled',
    description: slide.subtitle || slide.description || '',
    image: firstImage,
    coverImage: imageUrl,
    src: imageUrl, // Some components use 'src' instead of 'coverImage'
    link: link,
    buttonText: buttonText,
    isSlide: true,
    gallery: null, // Prevent popup from opening
    order: slide.order || 0,
    productId: slide.content?.productId || null,
  };
};

export const mapProductData = (product) => {
  if (!product) return null;

  const variants = product.variants || product.ProductVariants || [];
  
  return {
    id: product.id,
    title: product.name,
    description: product.description,
    src: cmsApi.getMediaUrl(product.mainImage || product.image),
    coverImage: cmsApi.getMediaUrl(product.mainImage || product.image),
    category: product.Category?.name || product.category_name || product.category || 'general',
    gallery: variants.length > 0 ? variants.map(variant => ({
      src: cmsApi.getMediaUrl(variant.mainImage || variant.image),
      label: variant.name,
      price: variant.price ? `Rp ${parseInt(variant.price).toLocaleString('id-ID')}` : 'Hubungi Kami',
      description: variant.description || product.description || '',
      features: parseFeatures(variant.attributes?.features || variant.features),
      specs: parseSpecs(variant.attributes?.specifications || variant.specifications),
      colors: parseColors(variant.attributes?.colors || variant.colors),
    })) : [
      {
        src: cmsApi.getMediaUrl(product.mainImage || product.image),
        label: product.name,
        price: product.price ? `Rp ${parseInt(product.price).toLocaleString('id-ID')}` : 'Hubungi Kami',
        description: product.description || '',
        features: parseFeatures(product.features),
        specs: parseSpecs(product.specifications),
        colors: [],
      }
    ],
    isSlide: false,
  };
};

// ============================================
// HELPER PARSERS
// ============================================

const parseFeatures = (features) => {
  if (!features) return [];
  if (Array.isArray(features)) return features;
  try {
    const parsed = JSON.parse(features);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return features.split('\n').filter(f => f.trim()).map(f => f.trim());
  }
};

const parseSpecs = (specs) => {
  if (!specs) return {};
  if (typeof specs === 'object' && !Array.isArray(specs)) return specs;
  try {
    const parsed = JSON.parse(specs);
    return typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const parseColors = (colors) => {
  if (!colors) return [];
  if (Array.isArray(colors)) return colors;
  try {
    const parsed = JSON.parse(colors);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// ============================================
// FETCH FUNCTIONS untuk Server Components
// ============================================

/**
 * Fetch all products with error handling
 * Use this in Server Components
 */
export async function fetchProducts(params = {}) {
  try {
    const response = await cmsApi.getProducts(params);
    if (response.success && response.data) {
      return response.data.map(mapProductData);
    }
    return [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

/**
 * Fetch home slides with error handling
 * Returns slides ordered by 'order' field
 */
export async function fetchHomeSlides() {
  try {
    console.log('🎠 Fetching home slides from CMS...');
    const response = await cmsApi.getHomeSlides();
    
    if (response.success && response.data) {
      console.log(`✅ Got ${response.data.length} home slides`);
      return response.data.map(mapHomeSlideData).filter(Boolean);
    }
    
    console.log('⚠️  No home slides found, returning empty array');
    return [];
  } catch (error) {
    console.error('❌ Error fetching home slides:', error);
    return [];
  }
}

/**
 * Fetch site settings
 */
export async function fetchSettings() {
  try {
    const response = await cmsApi.getSettings();
    if (response.success && response.data) {
      return response.data;
    }
    return null;
  } catch (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
}

/**
 * Fetch categories
 */
export async function fetchCategories() {
  try {
    const response = await cmsApi.getCategories();
    if (response.success && response.data) {
      return response.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

/**
 * Fetch content by type
 */
export async function fetchContent(type) {
  try {
    const response = await cmsApi.getContent(type);
    if (response.success && response.data && response.data.length > 0) {
      return response.data[0];
    }
    return null;
  } catch (error) {
    console.error(`Error fetching content (${type}):`, error);
    return null;
  }
}

// Alias agar HomeSection bisa import getImageUrl
export const getImageUrl = (path) => cmsApi.getMediaUrl(path);

export default cmsApi;