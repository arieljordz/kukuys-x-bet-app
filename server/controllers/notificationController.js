import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { RoleEnum } from "../enums/enums.js";

// Get user's notifications
export const getMyNotifications = async (req, res) => {
  try {
    const filter = {
      user: req.user._id,
      forAdmin: req.user.role === RoleEnum.ADMIN ? true : false,
    };

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(10); // Optional: pagination

    res.status(200).json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

// Mark single notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json(notification);
  } catch (err) {
    console.error("Error marking notification as read:", err);
    res.status(500).json({ message: "Failed to mark notification as read" });
  }
};

// Delete single notification
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ message: "Notification deleted successfully" });
  } catch (err) {
    console.error("Error deleting notification:", err);
    res.status(500).json({ message: "Failed to delete notification" });
  }
};

// ✅ Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    res.status(200).json({ message: "All notifications marked as read" });
  } catch (err) {
    console.error("Error marking all notifications as read:", err);
    res.status(500).json({ message: "Failed to mark all as read" });
  }
};

// ✅ Delete all notifications
export const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ user: req.user._id });
    res.status(200).json({ message: "All notifications deleted successfully" });
  } catch (err) {
    console.error("Error clearing notifications:", err);
    res.status(500).json({ message: "Failed to delete notifications" });
  }
};

export const broadcastNotification = async (req, res) => {
  try {
    const { message } = req.body;

    if (req.user.role !== RoleEnum.ADMIN) {
      return res.status(403).json({ message: "Only admins can broadcast" });
    }

    if (!message || message.trim() === "") {
      return res.status(400).json({ message: "Message is required." });
    }

    const users = await User.find({ role: { $ne: RoleEnum.ADMIN } }).select("_id");

    const notifications = users.map((user) => ({
      user: user._id,
      message: message.trim(),
      icon: "fas fa-bullhorn", // or remove this if not needed
      type: "broadcast",
      forAdmin: false,
    }));

    await Notification.insertMany(notifications);

    res.status(200).json({ message: "Notification broadcasted to all users." });
  } catch (err) {
    console.error("Broadcast error:", err);
    res.status(500).json({ message: "Failed to broadcast notification" });
  }
};
