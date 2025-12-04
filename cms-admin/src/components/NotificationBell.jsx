// components/NotificationBell.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiBell, FiCheck, FiTrash2, FiX, FiCheckCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import notificationService from '../services/notificationService';
import { toast } from 'react-toastify';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const pollIntervalRef = useRef(null);

  // ============================
  //  FETCH NOTIFICATIONS
  // ============================
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await notificationService.getAll({ limit: 20 });

      if (response.success) {
        setNotifications(response.data || []);
        setUnreadCount(response.unreadCount || 0);
      }
    } catch (error) {
      console.error('Fetch notifications error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch only unread count (lighter request)
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationService.getUnreadCount();

      if (response.success) {
        const newCount = response.count || 0;

        if (newCount !== unreadCount) {
          setUnreadCount(newCount);

          if (newCount > unreadCount && isOpen) {
            fetchNotifications();
          }
        }
      }
    } catch (error) {
      console.error('Fetch unread count error:', error);
    }
  }, [unreadCount, isOpen, fetchNotifications]);

  // Initial Load
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, []);

  // Poll unread count every 15 seconds
  useEffect(() => {
    pollIntervalRef.current = setInterval(() => {
      fetchUnreadCount();
    }, 15000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [fetchUnreadCount]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // ============================
  //  ACTION HANDLERS
  // ============================

  const handleMarkAsRead = async (id, event) => {
    event?.stopPropagation();

    try {
      await notificationService.markAsRead(id);

      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, isRead: true, readAt: new Date() } : n
      ));

      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();

      setNotifications(notifications.map(n => ({
        ...n,
        isRead: true,
        readAt: new Date()
      })));

      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id, event) => {
    event?.stopPropagation();

    try {
      await notificationService.delete(id);

      const deletedNotif = notifications.find(n => n.id === id);

      setNotifications(notifications.filter(n => n.id !== id));

      if (deletedNotif && !deletedNotif.isRead) {
        setUnreadCount(Math.max(0, unreadCount - 1));
      }

      toast.success('Notification deleted');
    } catch {
      toast.error('Failed to delete notification');
    }
  };

  const handleClearAll = async () => {
    try {
      await notificationService.clearAll();

      setNotifications(notifications.filter(n => !n.isRead));

      toast.success('Read notifications cleared');
    } catch {
      toast.error('Failed to clear notifications');
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    if (notification.link) {
      navigate(notification.link);
      setIsOpen(false);
    }
  };

  const toggleDropdown = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  // ============================
  //  RENDER HELPERS (ICONS & COLORS)
  // ============================

  const getIcon = (type) => {
    const map = {
      content: '📄',
      product: '📦',
      category: '🏷️',
      media: '🖼️',
      user: '👤',
      settings: '⚙️'
    };
    for (const key in map) {
      if (type.includes(key)) return map[key];
    }
    return '🔔';
  };

  const getColor = (type) => {
    if (type.includes('created')) return 'text-green-600';
    if (type.includes('updated')) return 'text-blue-600';
    if (type.includes('deleted')) return 'text-red-600';
    return 'text-gray-600';
  };

  const timeAgo = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diff = now - d;

    const min = Math.floor(diff / 60000);
    const hr = Math.floor(diff / 3600000);
    const day = Math.floor(diff / 86400000);

    if (min < 1) return 'Just now';
    if (min < 60) return `${min}m ago`;
    if (hr < 24) return `${hr}h ago`;
    if (day < 7) return `${day}d ago`;

    return d.toLocaleDateString();
  };

  // ============================
  //  RENDER UI
  // ============================

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon */}
      <button
        onClick={toggleDropdown}
        className="relative p-2 text-gray-600 rounded-lg hover:text-gray-900 hover:bg-gray-100"
      >
        <FiBell className="w-6 h-6" />

        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl w-96">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gray-50">
            <div>
              <h3 className="text-lg font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-xs text-gray-500">{unreadCount} unread</p>
              )}
            </div>

            <div className="flex gap-2">
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="p-2 text-indigo-600 rounded-lg hover:bg-indigo-50">
                  <FiCheckCircle className="w-5 h-5" />
                </button>
              )}
              {notifications.some(n => n.isRead) && (
                <button onClick={handleClearAll} className="p-2 text-gray-600 rounded-lg hover:bg-gray-100">
                  <FiTrash2 className="w-5 h-5" />
                </button>
              )}
              <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 rounded-lg hover:text-gray-600 hover:bg-gray-100">
                <FiX className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto max-h-96">
            {loading && notifications.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 mx-auto border-b-2 border-indigo-600 rounded-full animate-spin"></div>
                <p className="mt-2 text-sm text-gray-600">Loading...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <FiBell className="w-12 h-12 mx-auto text-gray-300" />
                <p className="mt-2 text-sm font-medium text-gray-600">No notifications</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`group relative p-4 flex gap-3 cursor-pointer hover:bg-gray-50 
                    ${!n.isRead ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                  onClick={() => handleNotificationClick(n)}
                >
                  <div className={`text-2xl ${getColor(n.type)}`}>{getIcon(n.type)}</div>

                  <div className="flex-1">
                    <h4 className={`text-sm font-semibold ${!n.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {n.title}
                    </h4>
                    <p className="mt-1 text-xs text-gray-600">{n.message}</p>
                    <p className="mt-1 text-xs text-gray-400">{timeAgo(n.createdAt)}</p>
                  </div>

                  {/* Hover actions */}
                  <div className="absolute transition opacity-0 right-4 top-4 group-hover:opacity-100">
                    <div className="flex gap-1">
                      {!n.isRead && (
                        <button
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded"
                        >
                          <FiCheck className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={(e) => handleDelete(n.id, e)}
                        className="p-1.5 text-red-600 hover:bg-red-100 rounded"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 text-center border-t bg-gray-50">
              <button
                onClick={() => navigate('/notifications')}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
