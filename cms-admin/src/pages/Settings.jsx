// pages/Settings.jsx - WITH RBAC
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import settingsService from '../services/settingsService';
import usePermission from '../hooks/usePermission';
import { FiSave, FiAlertCircle } from 'react-icons/fi';

const Settings = () => {
  const { canUpdate, isAdmin } = usePermission('settings');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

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
    }
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      if (response.success) {
        setSettings(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async (section) => {
    if (!canUpdate) {
      toast.error('You do not have permission to update settings');
      return;
    }

    try {
      setSaving(true);
      const response = await settingsService.updateSection(section, settings[section]);
      
      if (response.success) {
        toast.success('Settings updated successfully');
        fetchSettings();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: '⚙️' },
    { id: 'social', name: 'Social Media', icon: '📱' },
    { id: 'seo', name: 'SEO', icon: '🔍' }
  ];

  if (loading) {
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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="mt-1 text-gray-600">
              Manage your website settings
              {!canUpdate && (
                <span className="ml-2 text-xs font-semibold text-amber-600">
                  (View Only - You cannot make changes)
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Permission Warning */}
      {!canUpdate && (
        <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
          <div className="flex items-start">
            <FiAlertCircle className="w-5 h-5 text-amber-600 mr-3 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900">View Only Mode</h3>
              <p className="mt-1 text-sm text-amber-700">
                You can view the settings but cannot make any changes. Only administrators can update settings.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <div className="flex px-6 space-x-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Site Name
                  </label>
                  <input
                    type="text"
                    value={settings.general.siteName || ''}
                    onChange={(e) => handleChange('general', 'siteName', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="RATAPIN"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.general.contactEmail || ''}
                    onChange={(e) => handleChange('general', 'contactEmail', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="contact@example.com"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={settings.general.phone || ''}
                    onChange={(e) => handleChange('general', 'phone', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="+62 xxx xxx xxxx"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Business Hours
                  </label>
                  <input
                    type="text"
                    value={settings.general.businessHours || ''}
                    onChange={(e) => handleChange('general', 'businessHours', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="Mon-Fri: 9AM-5PM"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Site Description
                  </label>
                  <textarea
                    value={settings.general.siteDescription || ''}
                    onChange={(e) => handleChange('general', 'siteDescription', e.target.value)}
                    disabled={!canUpdate}
                    rows="3"
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="Your site description..."
                  ></textarea>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <textarea
                    value={settings.general.address || ''}
                    onChange={(e) => handleChange('general', 'address', e.target.value)}
                    disabled={!canUpdate}
                    rows="2"
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="Your business address..."
                  ></textarea>
                </div>
              </div>

              {canUpdate && (
                <div className="flex justify-end pt-4 border-t">
                  <button
                    onClick={() => handleSave('general')}
                    disabled={saving}
                    className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiSave className="mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Social Media Settings */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Facebook
                  </label>
                  <input
                    type="text"
                    value={settings.social.facebook || ''}
                    onChange={(e) => handleChange('social', 'facebook', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={settings.social.instagram || ''}
                    onChange={(e) => handleChange('social', 'instagram', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="https://instagram.com/yourpage"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Twitter
                  </label>
                  <input
                    type="text"
                    value={settings.social.twitter || ''}
                    onChange={(e) => handleChange('social', 'twitter', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="https://twitter.com/yourpage"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    WhatsApp
                  </label>
                  <input
                    type="text"
                    value={settings.social.whatsapp || ''}
                    onChange={(e) => handleChange('social', 'whatsapp', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="+62 xxx xxx xxxx"
                  />
                </div>
              </div>

              {canUpdate && (
                <div className="flex justify-end pt-4 border-t">
                  <button
                    onClick={() => handleSave('social')}
                    disabled={saving}
                    className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiSave className="mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SEO Settings */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={settings.seo.metaTitle || ''}
                    onChange={(e) => handleChange('seo', 'metaTitle', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="Your Site - Best Products"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Description
                  </label>
                  <textarea
                    value={settings.seo.metaDescription || ''}
                    onChange={(e) => handleChange('seo', 'metaDescription', e.target.value)}
                    disabled={!canUpdate}
                    rows="3"
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="Description for search engines (160 characters recommended)"
                  ></textarea>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Meta Keywords
                  </label>
                  <input
                    type="text"
                    value={settings.seo.metaKeywords || ''}
                    onChange={(e) => handleChange('seo', 'metaKeywords', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="keyword1, keyword2, keyword3"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Google Analytics ID
                  </label>
                  <input
                    type="text"
                    value={settings.seo.googleAnalyticsId || ''}
                    onChange={(e) => handleChange('seo', 'googleAnalyticsId', e.target.value)}
                    disabled={!canUpdate}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      !canUpdate ? 'bg-gray-100 cursor-not-allowed' : ''
                    }`}
                    placeholder="G-XXXXXXXXXX"
                  />
                </div>
              </div>

              {canUpdate && (
                <div className="flex justify-end pt-4 border-t">
                  <button
                    onClick={() => handleSave('seo')}
                    disabled={saving}
                    className="flex items-center px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiSave className="mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;