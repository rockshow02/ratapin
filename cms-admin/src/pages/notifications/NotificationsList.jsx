// pages/notifications/NotificationsList.jsx
import React, { useEffect, useState } from "react";
import notificationService from "../../services/notificationService";
import { FiCheck, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";

const NotificationsList = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getAll({ limit: 100 });

      if (response.success) {
        setNotifications(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      toast.error("Failed to mark as read");
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification deleted");
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">All Notifications</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        </div>
      ) : notifications.length === 0 ? (
        <p className="text-gray-500">No notifications found.</p>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between p-4 bg-white border rounded-lg shadow-sm ${
                !n.isRead ? "border-blue-400 bg-blue-50" : "border-gray-200"
              }`}
            >
              <div>
                <h3 className="text-sm font-medium">{n.title}</h3>
                <p className="text-xs text-gray-600">{n.message}</p>
                <p className="mt-1 text-[10px] text-gray-400">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!n.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="p-2 text-blue-600 rounded-lg hover:bg-blue-100"
                  >
                    <FiCheck className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => handleDelete(n.id)}
                  className="p-2 text-red-600 rounded-lg hover:bg-red-100"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsList;
