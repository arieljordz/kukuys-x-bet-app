import api from "../api/api";

export const fetchMyNotifications = async () => {
  const res = await api.get("/api/notifications");
  return res.data;
};

export const markNotificationAsRead = async (id) => {
  const res = await api.patch(`/api/notifications/${id}/read`);
  return res.data;
};

export const deleteNotification = async (id) => {
  const res = await api.delete(`/api/notifications/${id}`);
  return res.data;
};

// ✅ NEW: Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  const res = await api.patch(`/api/notifications/mark-all-read`);
  return res.data;
};

// ✅ NEW: Delete all notifications
export const clearAllNotifications = async () => {
  const res = await api.delete(`/api/notifications/clear-all`);
  return res.data;
};

export const broadcastNotification = async ({ message }) => {
  const res = await api.post("/api/notifications/broadcast", { message });
  return res.data;
};