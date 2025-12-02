// pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import contentService from '../services/contentService';
import productService from '../services/productService';
import authService from '../services/authService';
import { FiFileText, FiPackage, FiUsers, FiCheckCircle } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalContents: 0,
    publishedContents: 0,
    totalProducts: 0,
    publishedProducts: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Fetch contents
      const contentsRes = await contentService.getAll();
      const contents = contentsRes.data || [];
      const publishedContents = contents.filter(c => c.status === 'published');

      // Fetch products
      const productsRes = await productService.getAll();
      const products = productsRes.data || [];
      const publishedProducts = products.filter(p => p.status === 'published');

      // Fetch users (only for admin)
      let totalUsers = 0;
      if (user?.role === 'admin') {
        try {
          const usersRes = await authService.getUsers();
          totalUsers = usersRes.data?.length || 0;
        } catch (error) {
          console.error('Error fetching users:', error);
        }
      }

      setStats({
        totalContents: contents.length,
        publishedContents: publishedContents.length,
        totalProducts: products.length,
        publishedProducts: publishedProducts.length,
        totalUsers,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Contents',
      value: stats.totalContents,
      icon: FiFileText,
      color: 'bg-blue-500',
      subtitle: `${stats.publishedContents} published`,
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: FiPackage,
      color: 'bg-green-500',
      subtitle: `${stats.publishedProducts} published`,
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: FiUsers,
      color: 'bg-purple-500',
      subtitle: 'Active users',
      showOnlyForAdmin: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="p-6 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="mt-1 text-gray-600">
          Here's what's happening with your content today.
        </p>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 bg-white rounded-lg shadow animate-pulse">
              <div className="w-1/2 h-4 mb-4 bg-gray-200 rounded"></div>
              <div className="w-1/3 h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat, index) => {
            // Skip if showOnlyForAdmin and user is not admin
            if (stat.showOnlyForAdmin && user?.role !== 'admin') {
              return null;
            }

            return (
              <div
                key={index}
                className="p-6 transition-shadow duration-200 bg-white rounded-lg shadow hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className="mt-1 text-sm text-gray-500">{stat.subtitle}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-6 bg-white rounded-lg shadow">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <a
            href="/content"
            className="flex items-center p-4 transition-colors duration-200 border-2 border-gray-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50"
          >
            <FiFileText className="w-6 h-6 mr-3 text-indigo-600" />
            <div>
              <p className="font-medium text-gray-900">Manage Content</p>
              <p className="text-sm text-gray-600">Edit website sections</p>
            </div>
          </a>
          <a
            href="/products"
            className="flex items-center p-4 transition-colors duration-200 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50"
          >
            <FiPackage className="w-6 h-6 mr-3 text-green-600" />
            <div>
              <p className="font-medium text-gray-900">Manage Products</p>
              <p className="text-sm text-gray-600">Add or edit products</p>
            </div>
          </a>
          {user?.role === 'admin' && (
            <a
              href="/users"
              className="flex items-center p-4 transition-colors duration-200 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50"
            >
              <FiUsers className="w-6 h-6 mr-3 text-purple-600" />
              <div>
                <p className="font-medium text-gray-900">Manage Users</p>
                <p className="text-sm text-gray-600">User administration</p>
              </div>
            </a>
          )}
        </div>
      </div>

      {/* Recent Activity (placeholder) */}
      <div className="p-6 bg-white rounded-lg shadow">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Activity</h2>
        <div className="space-y-4">
          <div className="flex items-start">
            <div className="p-2 mr-3 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Content Published</p>
              <p className="text-sm text-gray-600">Home section updated successfully</p>
              <p className="mt-1 text-xs text-gray-500">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start">
            <div className="p-2 mr-3 bg-blue-100 rounded-lg">
              <FiPackage className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">New Product Added</p>
              <p className="text-sm text-gray-600">Product "Sample Product" created</p>
              <p className="mt-1 text-xs text-gray-500">5 hours ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;