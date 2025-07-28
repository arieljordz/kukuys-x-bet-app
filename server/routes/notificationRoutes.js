import express from "express";
import {
  getMyNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "../controllers/notificationController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Static routes first
router.get("/", protect, getMyNotifications);
router.patch("/mark-all-read", protect, markAllNotificationsAsRead);
router.delete("/clear-all", protect, clearAllNotifications);

// Dynamic routes last
router.patch("/:id/read", protect, markNotificationAsRead);
router.delete("/:id", protect, deleteNotification);

export default router;
