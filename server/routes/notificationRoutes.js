import express from "express";
import {
  getMyNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllNotificationsAsRead,
  clearAllNotifications,
  broadcastNotification,
} from "../controllers/notificationController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Static routes first
router.get("/", protect, getMyNotifications);
router.patch("/mark-all-read", protect, markAllNotificationsAsRead);
router.delete("/clear-all", protect, clearAllNotifications);
router.post("/broadcast", protect, broadcastNotification);

// Dynamic routes last
router.patch("/:id/read", protect, markNotificationAsRead);
router.delete("/:id", protect, deleteNotification);
router.post("/broadcast", protect, broadcastNotification); 

export default router;
