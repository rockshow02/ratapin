'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import Coverflow from './Coverflow';
import ProductPopup from './ProductPopup';
import { getImageUrl, cmsApi, mapProductData } from '../services/api/cms';
import { useHomeSlides } from '../hooks/useHomeSlides';

export default function HomeSection({ slides = [], products = [] }) {
  
  // ================================
  // 🎠 FETCH HOME SLIDES FROM CMS
  // ================================
  const { 
    slides: cmsSlides, 
    loading: slidesLoading, 
    error: slidesError 
  } = useHomeSlides();

  // ================================
  // ✅ PRIORITIZE CMS SLIDES
  // ================================
  const effectiveSlides = useMemo(() => {
    if (slidesLoading) {
      console.log('⏳ Slides loading...');
      return [];
    }
    
    if (cmsSlides && cmsSlides.length > 0) {
      console.log(`✅ Using ${cmsSlides.length} CMS slides`);
      return cmsSlides;
    }
    
    if (slides && slides.length > 0) {
      console.log(`⚠️  Using ${slides.length} prop slides (fallback)`);
      return slides.map(sl => ({
        ...sl,
        title: sl.title || "",
        description: sl.description || "",
        coverImage: getImageUrl(sl.image),
        gallery: null,
        isSlide: true,
      }));
    }
    
    console.log('❌ No slides available');
    return [];
  }, [cmsSlides, slides, slidesLoading]);

  // ================================
  // 📦 NORMALIZE PRODUCTS
  // ================================
  const normalizedProducts = useMemo(() => {
    return products.map(p => ({
      ...p,
      coverImage: p.coverImage || (p.gallery && p.gallery[0] ? p.gallery[0].src : null),
      isSlide: false,
    }));
  }, [products]);

  // ====================================
  // 🎯 DISPLAY DATA: Slides > Products
  // ====================================
  const displayData = effectiveSlides.length > 0 
    ? effectiveSlides 
    : normalizedProducts;

  const [currentIndex, setCurrentIndex] = useState(
    Math.min(3, Math.floor(displayData.length / 2))
  );

  const [isAnimating, setIsAnimating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(false);
  const autoplayRef = useRef(null);

  const updateCoverflow = useCallback((newIndex) => {
    if (isAnimating || displayData.length === 0) return;
    setIsAnimating(true);
    setCurrentIndex(newIndex);
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating, displayData.length]);

  const navigate = useCallback((dir) => {
    if (isAnimating || displayData.length === 0) return;
    let idx = currentIndex + dir;
    if (idx < 0) idx = displayData.length - 1;
    if (idx >= displayData.length) idx = 0;
    updateCoverflow(idx);
  }, [currentIndex, isAnimating, updateCoverflow, displayData.length]);

  const goToIndex = useCallback((idx) => {
    if (isAnimating || idx === currentIndex || displayData.length === 0) return;
    updateCoverflow(idx);
  }, [isAnimating, currentIndex, updateCoverflow, displayData.length]);

  const startAutoplay = useCallback(() => {
    if (!autoplayRef.current && displayData.length > 0) {
      autoplayRef.current = setInterval(() => {
        setCurrentIndex(p => (p + 1) % displayData.length);
      }, 5000);
    }
  }, [displayData.length]);

  const stopAutoplay = useCallback(() => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const toggleAutoplay = useCallback(() => {
    if (isPlaying) { 
      stopAutoplay(); 
      setIsPlaying(false); 
    } else { 
      startAutoplay(); 
      setIsPlaying(true); 
    }
  }, [isPlaying, startAutoplay, stopAutoplay]);

  const handleUserInteraction = useCallback(() => {
    stopAutoplay();
    setIsPlaying(false);
  }, [stopAutoplay]);

  // 🎯 POPUP / LINK HANDLER - WITH PRODUCT FETCH
  const openPopup = useCallback(async (idx) => {
    const item = displayData[idx];

    if (!item) return;

    console.log('🎯 Click detected:', {
      isSlide: item.isSlide,
      productId: item.productId,
      link: item.link,
      hasGallery: !!item.gallery
    });

    // If it's a slide with productId, fetch and show popup
    if (item.isSlide && item.productId) {
      console.log('📦 Fetching product:', item.productId);
      
      try {
        setLoadingProduct(true);
        stopAutoplay();
        setIsPlaying(false);

        const response = await cmsApi.getProductById(item.productId);
        
        if (response.success && response.data) {
          const productData = mapProductData(response.data);
          console.log('✅ Product loaded:', productData);
          
          setActiveProduct(productData);
          setShowPopup(true);
        } else {
          console.log('⚠️  Product not found, navigating instead');
          // Fallback: navigate to product page
          if (item.link && item.link !== '#') {
            window.location.href = item.link;
          }
        }
      } catch (error) {
        console.error('❌ Error fetching product:', error);
        // Fallback: navigate to product page
        if (item.link && item.link !== '#') {
          window.location.href = item.link;
        }
      } finally {
        setLoadingProduct(false);
      }
      return;
    }

    // If it's a slide with link (no productId), navigate
    if (item.isSlide && item.link && item.link !== '#') {
      console.log('🔗 Navigating to:', item.link);
      window.location.href = item.link;
      return;
    }

    // If it's a product with gallery, open popup directly
    if (!item.isSlide && item.gallery) {
      console.log('📦 Opening product popup');
      setActiveProduct(item);
      setShowPopup(true);
      stopAutoplay();
      setIsPlaying(false);
    }

  }, [displayData, stopAutoplay]);

  useEffect(() => { 
    if (displayData.length > 0) startAutoplay();
    return () => stopAutoplay(); 
  }, [startAutoplay, stopAutoplay, displayData.length]);

  useEffect(() => {
    if (displayData.length > 0 && currentIndex >= displayData.length) {
      setCurrentIndex(0);
    }
  }, [displayData.length, currentIndex]);

  // ================================
  // 🎨 LOADING STATE
  // ================================
  if (slidesLoading && displayData.length === 0) {
    return (
      <section id="home" className="section">
        <div className="coverflow-wrapper">
          <div className="info">
            <h2>Loading...</h2>
            <p>Memuat carousel homepage...</p>
          </div>
        </div>
      </section>
    );
  }

  // ================================
  // ⚠️ EMPTY STATE
  // ================================
  if (displayData.length === 0) {
    return (
      <section id="home" className="section">
        <div className="coverflow-wrapper">
          <div className="info">
            <h2>Selamat Datang</h2>
            <p>Belum ada konten untuk ditampilkan. Silakan tambahkan Home Slides di CMS Admin.</p>
          </div>
        </div>
      </section>
    );
  }

  const currentItem = displayData[currentIndex] || displayData[0];

  return (
    <section id="home" className="section">
      <div className="coverflow-wrapper">
        <div className="info">
          <h2 key={`title-${currentIndex}`}>{currentItem.title}</h2>
          <p key={`desc-${currentIndex}`}>{currentItem.description}</p>
          
          {/* Show button for slides with links or productId */}
          {currentItem.isSlide && (currentItem.link || currentItem.productId) && currentItem.buttonText && (
            <button
              onClick={() => openPopup(currentIndex)}
              disabled={loadingProduct}
              className="cta-button" style={{ marginTop: 16, border: 'none', fontSize: 16, opacity: loadingProduct ? 0.5 : 1, cursor: loadingProduct ? 'not-allowed' : 'pointer' }}
            >
              {loadingProduct ? 'Loading...' : currentItem.buttonText}
            </button>
          )}
        </div>

        <Coverflow
          items={displayData}
          currentIndex={currentIndex}
          isPlaying={isPlaying}
          onNavigate={navigate}
          onGoToIndex={goToIndex}
          onSelectActive={openPopup}
          onUserInteract={handleUserInteraction}
          toggleAutoplay={toggleAutoplay}
        />
      </div>

      {/* Loading overlay */}
      {loadingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
            <p className="text-white">Loading product details...</p>
          </div>
        </div>
      )}

      {/* Product Popup */}
      {showPopup && activeProduct && activeProduct.gallery && (
        <ProductPopup 
          product={activeProduct}
          onClose={() => { 
            setShowPopup(false); 
            setActiveProduct(null); 
          }} 
        />
      )}
    </section>
  );
}