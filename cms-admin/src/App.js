// App.js - WITH NOTIFICATION ROUTES (Final Updated)
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layout
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import ChangePassword from './pages/ChangePassword';

// Content Pages
import ContentList from './pages/content/ContentList';
import ContentForm from './pages/content/ContentForm';

// Product Pages
import ProductList from './pages/products/ProductList';
import ProductForm from './pages/products/ProductForm';

// Category Pages
import CategoryList from './pages/categories/CategoryList';

// Media Pages
import MediaLibrary from './pages/MediaLibrary';

// Notification Page (🔔 Newly Added)
import NotificationsList from './pages/notifications/NotificationsList';

// User Management (Admin only)
import UserManagement from './pages/UserManagement';

// Settings (Admin only)
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route - Login */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute requireAuth={true}>
                <Layout>
                  <Routes>
                    {/* Dashboard */}
                    <Route path="/dashboard" element={<Dashboard />} />

                    {/* Profile */}
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/profile/edit" element={<EditProfile />} />
                    <Route path="/profile/change-password" element={<ChangePassword />} />

                    {/* Content */}
                    <Route path="/content" element={<ProtectedRoute resource="content" action="read"><ContentList /></ProtectedRoute>} />
                    <Route path="/content/create" element={<ProtectedRoute resource="content" action="create"><ContentForm /></ProtectedRoute>} />
                    <Route path="/content/edit/:id" element={<ProtectedRoute resource="content" action="update"><ContentForm /></ProtectedRoute>} />

                    {/* Product */}
                    <Route path="/products" element={<ProtectedRoute resource="product" action="read"><ProductList /></ProtectedRoute>} />
                    <Route path="/products/create" element={<ProtectedRoute resource="product" action="create"><ProductForm /></ProtectedRoute>} />
                    <Route path="/products/edit/:id" element={<ProtectedRoute resource="product" action="update"><ProductForm /></ProtectedRoute>} />

                    {/* Category */}
                    <Route path="/categories" element={<ProtectedRoute resource="category" action="read"><CategoryList /></ProtectedRoute>} />

                    {/* Media */}
                    <Route path="/media" element={<ProtectedRoute resource="media" action="read"><MediaLibrary /></ProtectedRoute>} />

                    {/* 🔔 Notifications Page - New */}
                    <Route 
                      path="/notifications" 
                      element={
                        <ProtectedRoute resource="notification" action="read">
                          <NotificationsList />
                        </ProtectedRoute>
                      } 
                    />

                    {/* User Management */}
                    <Route path="/users" element={<ProtectedRoute resource="user" action="read"><UserManagement /></ProtectedRoute>} />

                    {/* Settings */}
                    <Route path="/settings" element={<ProtectedRoute resource="settings" action="read"><Settings /></ProtectedRoute>} />

                    {/* Redirect */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    {/* 404 */}
                    <Route 
                      path="*" 
                      element={
                        <div className="flex items-center justify-center min-h-screen">
                          <div className="text-center">
                            <h1 className="text-6xl font-bold text-gray-900">404</h1>
                            <p className="mt-4 text-xl text-gray-600">Page not found</p>
                            <button
                              onClick={() => window.history.back()}
                              className="px-6 py-2 mt-6 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                            >
                              Go Back
                            </button>
                          </div>
                        </div>
                      } 
                    />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>

        {/* Toast */}
        <ToastContainer />
      </Router>
    </AuthProvider>
  );
}

export default App;
