// pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import settingsService from '../services/settingsService';
import uploadService from '../services/uploadService';
import { 
  FiSave, 
  FiGlobe, 
  FiShare2, 
  FiSearch, 
  FiImage, 
  FiSettings,
  FiUpload,
  FiX,
  FiRefreshCw
} from 'react-icons/fi';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [settings, setSettings] = useState({
    general: {
      siteName: '',
      siteDescription: '',
      contactEmail: '',
      phone: '',
      address: '',
      businessHours: '',
      logo: '',
      favicon: ''
    },
    social: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      whatsapp: '',
      shopee: '',
      tokopedia: ''
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      googleAnalyticsId: '',
      googleTagManagerId: '',
      facebookPixelId: ''
    },
    media: {
      maxUploadSize: 5242880,
      allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      imageQuality: 80
    },
    system: {
      maintenanceMode: false,
      maintenanceMessage: ''
    }
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getAll();
      if (response.success && response.data) {
        // Merge with defaults to ensure all properties exist
        const fetchedSettings = response.data;
        setSettings({
          general: {
            siteName: '',
            siteDescription: '',
            contactEmail: '',
            phone: '',
            address: '',
            businessHours: '',
            logo: '',
            favicon: '',
            ...fetchedSettings.general
          },
          social: {
            facebook: '',
            instagram: '',
            twitter: '',
            linkedin: '',
            whatsapp: '',
            shopee: '',
            tokopedia: '',
            ...fetchedSettings.social
          },
          seo: {
            metaTitle: '',
            metaDescription: '',
            metaKeywords: '',
            googleAnalyticsId: '',
            googleTagManagerId: '',
            facebookPixelId: '',
            ...fetchedSettings.seo
          },
          media: {
            maxUploadSize: 5242880,
            allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
            imageQuality: 80,
            ...fetchedSettings.media
          },
          system: {
            maintenanceMode: false,
            maintenanceMessage: 'Site is under maintenance. Please check back later.',
            ...fetchedSettings.system
          }
        });
      }
    } catch (error) {
      toast.error('Failed to load settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      if (type === 'logo') setUploadingLogo(true);
      if (type === 'favicon') setUploadingFavicon(true);

      const response = await uploadService.uploadSingle(file, 'settings');
      
      if (response.success && response.data) {
        handleInputChange('general', type, response.data.url);
        toast.success(`${type} uploaded successfully`);
      }
    } catch (error) {
      toast.error(`Failed to upload ${type}`);
      console.error(error);
    } finally {
      if (type === 'logo') setUploadingLogo(false);
      if (type === 'favicon') setUploadingFavicon(false);
    }
  };

  const removeImage = (type) => {
    handleInputChange('general', type, '');
    toast.success(`${type} removed`);
  };

  const handleSave = async (section) => {
    try {
      setLoading(true);
      let response;

      switch(section) {
        case 'general':
          response = await settingsService.updateGeneral(settings.general);
          break;
        case 'social':
          response = await settingsService.updateSocial(settings.social);
          break;
        case 'seo':
          response = await settingsService.updateSEO(settings.seo);
          break;
        case 'media':
          response = await settingsService.updateMedia(settings.media);
          break;
        case 'system':
          response = await settingsService.updateSystem(settings.system);
          break;
        default:
          return;
      }

      if (response.success) {
        toast.success(response.message || 'Settings saved successfully');
        fetchSettings(); // Refresh settings
      }
    } catch (error) {
      toast.error(error.message || 'Failed to save settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset all settings to default? This action will overwrite all current settings.\n\nTip: Consider backing up your settings first!')) {
      return;
    }

    try {
      setLoading(true);
      const response = await settingsService.reset();
      if (response.success) {
        toast.success('Settings reset successfully');
        fetchSettings();
      }
    } catch (error) {
      toast.error('Failed to reset settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackup = async () => {
    try {
      setLoading(true);
      const backup = await settingsService.backup();
      
      // Create blob and download
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `settings-backup-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Settings backup downloaded successfully');
    } catch (error) {
      toast.error('Failed to backup settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const backup = JSON.parse(e.target.result);
          
          if (!backup.data) {
            toast.error('Invalid backup file format');
            return;
          }

          if (!window.confirm('Are you sure you want to restore settings from this backup? Current settings will be overwritten.')) {
            return;
          }

          const response = await settingsService.restore(backup);
          if (response.success) {
            toast.success('Settings restored successfully');
            fetchSettings();
          }
        } catch (parseError) {
          toast.error('Invalid backup file');
          console.error(parseError);
        } finally {
          setLoading(false);
        }
      };

      reader.readAsText(file);
    } catch (error) {
      toast.error('Failed to restore settings');
      console.error(error);
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: FiGlobe },
    { id: 'social', name: 'Social Media', icon: FiShare2 },
    { id: 'seo', name: 'SEO', icon: FiSearch },
    { id: 'media', name: 'Media', icon: FiImage },
    { id: 'system', name: 'System', icon: FiSettings },
  ];

  if (loading && !settings.general.siteName) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="mt-1 text-gray-600">Manage your website settings and configurations</p>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center px-4 py-2 text-red-600 transition-colors border border-red-300 rounded-lg hover:bg-red-50"
            disabled={loading}
          >
            <FiRefreshCw className="mr-2" />
            Reset All
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">General Information</h2>
              
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Site Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={settings.general.siteName}
                    onChange={(e) => handleInputChange('general', 'siteName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="My Website"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.general.contactEmail}
                    onChange={(e) => handleInputChange('general', 'contactEmail', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="contact@example.com"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={settings.general.phone}
                    onChange={(e) => handleInputChange('general', 'phone', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="+62 123 456 789"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Business Hours
                  </label>
                  <input
                    type="text"
                    value={settings.general.businessHours}
                    onChange={(e) => handleInputChange('general', 'businessHours', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Mon-Fri: 9AM-5PM"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Site Description
                  </label>
                  <textarea
                    value={settings.general.siteDescription}
                    onChange={(e) => handleInputChange('general', 'siteDescription', e.target.value)}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Brief description of your website..."
                  ></textarea>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <textarea
                    value={settings.general.address}
                    onChange={(e) => handleInputChange('general', 'address', e.target.value)}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Your business address..."
                  ></textarea>
                </div>
              </div>

              {/* Logo Upload */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Site Logo
                </label>
                {settings.general.logo ? (
                  <div className="flex items-center space-x-4">
                    <img
                      src={settings.general.logo}
                      alt="Logo"
                      className="object-contain w-auto h-20 p-2 border border-gray-300 rounded"
                    />
                    <button
                      onClick={() => removeImage('logo')}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center w-full max-w-xs px-4 py-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500">
                    <div className="text-center">
                      <FiUpload className="w-8 h-8 mx-auto text-gray-400" />
                      <p className="mt-2 text-sm text-gray-600">
                        {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'logo')}
                      disabled={uploadingLogo}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Favicon Upload */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Favicon
                </label>
                {settings.general.favicon ? (
                  <div className="flex items-center space-x-4">
                    <img
                      src={settings.general.favicon}
                      alt="Favicon"
                      className="object-contain w-12 h-12 p-2 border border-gray-300 rounded"
                    />
                    <button
                      onClick={() => removeImage('favicon')}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center w-full max-w-xs px-4 py-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500">
                    <div className="text-center">
                      <FiUpload className="w-8 h-8 mx-auto text-gray-400" />
                      <p className="mt-2 text-sm text-gray-600">
                        {uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'favicon')}
                      disabled={uploadingFavicon}
                      className="hidden"
                    />
                  </label>
                )}
                <p className="mt-1 text-xs text-gray-500">Recommended size: 32x32px or 64x64px</p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSave('general')}
                  disabled={loading}
                  className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FiSave className="mr-2" />
                  {loading ? 'Saving...' : 'Save General Settings'}
                </button>
              </div>
            </div>
          )}

          {/* Social Media Settings */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">Social Media Links</h2>
              
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.facebook}
                    onChange={(e) => handleInputChange('social', 'facebook', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.instagram}
                    onChange={(e) => handleInputChange('social', 'instagram', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://instagram.com/youraccount"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Twitter URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.twitter}
                    onChange={(e) => handleInputChange('social', 'twitter', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://twitter.com/youraccount"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.linkedin}
                    onChange={(e) => handleInputChange('social', 'linkedin', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={settings.social.whatsapp}
                    onChange={(e) => handleInputChange('social', 'whatsapp', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="+628123456789"
                  />
                  <p className="mt-1 text-xs text-gray-500">Format: country code + number (no spaces)</p>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Shopee Store URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.shopee}
                    onChange={(e) => handleInputChange('social', 'shopee', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://shopee.co.id/yourstore"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Tokopedia Store URL
                  </label>
                  <input
                    type="url"
                    value={settings.social.tokopedia}
                    onChange={(e) => handleInputChange('social', 'tokopedia', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://tokopedia.com/yourstore"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSave('social')}
                  disabled={loading}
                  className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FiSave className="mr-2" />
                  {loading ? 'Saving...' : 'Save Social Settings'}
                </button>
              </div>
            </div>
          )}

          {/* SEO Settings */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">SEO Configuration</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={settings.seo.metaTitle}
                    onChange={(e) => handleInputChange('seo', 'metaTitle', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Your Website Title"
                  />
                  <p className="mt-1 text-xs text-gray-500">Recommended: 50-60 characters</p>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Description
                  </label>
                  <textarea
                    value={settings.seo.metaDescription}
                    onChange={(e) => handleInputChange('seo', 'metaDescription', e.target.value)}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Brief description of your website for search engines..."
                  ></textarea>
                  <p className="mt-1 text-xs text-gray-500">Recommended: 150-160 characters</p>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Keywords
                  </label>
                  <input
                    type="text"
                    value={settings.seo.metaKeywords}
                    onChange={(e) => handleInputChange('seo', 'metaKeywords', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="keyword1, keyword2, keyword3"
                  />
                  <p className="mt-1 text-xs text-gray-500">Comma-separated keywords</p>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="mb-4 font-semibold text-gray-900 text-md">Analytics & Tracking</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700">
                        Google Analytics ID
                      </label>
                      <input
                        type="text"
                        value={settings.seo.googleAnalyticsId}
                        onChange={(e) => handleInputChange('seo', 'googleAnalyticsId', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="G-XXXXXXXXXX"
                      />
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700">
                        Google Tag Manager ID
                      </label>
                      <input
                        type="text"
                        value={settings.seo.googleTagManagerId}
                        onChange={(e) => handleInputChange('seo', 'googleTagManagerId', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="GTM-XXXXXXX"
                      />
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-700">
                        Facebook Pixel ID
                      </label>
                      <input
                        type="text"
                        value={settings.seo.facebookPixelId}
                        onChange={(e) => handleInputChange('seo', 'facebookPixelId', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="123456789012345"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSave('seo')}
                  disabled={loading}
                  className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FiSave className="mr-2" />
                  {loading ? 'Saving...' : 'Save SEO Settings'}
                </button>
              </div>
            </div>
          )}

          {/* Media Settings */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">Media Configuration</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Max Upload Size (MB)
                  </label>
                  <input
                    type="number"
                    value={settings.media.maxUploadSize / 1048576}
                    onChange={(e) => handleInputChange('media', 'maxUploadSize', parseFloat(e.target.value) * 1048576)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="5"
                    min="1"
                    max="50"
                  />
                  <p className="mt-1 text-xs text-gray-500">Maximum file size for uploads</p>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Image Quality (%)
                  </label>
                  <input
                    type="number"
                    value={settings.media.imageQuality}
                    onChange={(e) => handleInputChange('media', 'imageQuality', parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="80"
                    min="1"
                    max="100"
                  />
                  <p className="mt-1 text-xs text-gray-500">Image compression quality (1-100)</p>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Allowed File Types
                  </label>
                  <div className="space-y-2">
                    {['image/jpeg', 'image/png', 'image/gif', 'image/webp'].map((type) => (
                      <label key={type} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.media.allowedFileTypes.includes(type)}
                          onChange={(e) => {
                            const types = e.target.checked
                              ? [...settings.media.allowedFileTypes, type]
                              : settings.media.allowedFileTypes.filter(t => t !== type);
                            handleInputChange('media', 'allowedFileTypes', types);
                          }}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSave('media')}
                  disabled={loading}
                  className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FiSave className="mr-2" />
                  {loading ? 'Saving...' : 'Save Media Settings'}
                </button>
              </div>
            </div>
          )}

          {/* System Settings */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">System Configuration</h2>
              
              <div className="space-y-4">
                <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
                  <div className="flex items-start">
                    <FiSettings className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="mb-1 text-sm font-semibold text-yellow-900">Maintenance Mode</h3>
                      <p className="text-sm text-yellow-700">
                        When enabled, your website will show a maintenance message to visitors. 
                        Admin users can still access the site.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">
                      Enable Maintenance Mode
                    </label>
                    <p className="mt-1 text-xs text-gray-500">
                      Visitors will see the maintenance message below
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.system.maintenanceMode}
                      onChange={(e) => handleInputChange('system', 'maintenanceMode', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Maintenance Message
                  </label>
                  <textarea
                    value={settings.system.maintenanceMessage}
                    onChange={(e) => handleInputChange('system', 'maintenanceMessage', e.target.value)}
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="We're currently performing scheduled maintenance. We'll be back soon!"
                  ></textarea>
                  <p className="mt-1 text-xs text-gray-500">
                    This message will be displayed to visitors when maintenance mode is enabled
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => handleSave('system')}
                  disabled={loading}
                  className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FiSave className="mr-2" />
                  {loading ? 'Saving...' : 'Save System Settings'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;