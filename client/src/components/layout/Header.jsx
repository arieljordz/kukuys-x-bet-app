import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import { useNotificationSocket } from "../../context/NotificationSocketContext";
import { formatCurrency } from "../../utils/formatUtils";
import {
  fetchMyNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "../../services/notificationService";
import moment from "moment";

const Header = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const { socket } = useNotificationSocket();

  const [notifications, setNotifications] = useState([]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const loadNotifications = async () => {
    try {
      const data = await fetchMyNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNotification = (data) => {
      setNotifications((prev) => [data, ...prev]);
    };

    socket.on("notification", handleNotification);
    return () => socket.off("notification", handleNotification);
  }, [socket]);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllNotifications();
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear all notifications:", error);
    }
  };

  const renderNotifications = () => {
    if (notifications.length === 0) {
      return (
        <span className="dropdown-item text-muted">No new notifications</span>
      );
    }

    return notifications.map((notif) => (
      <React.Fragment key={notif._id}>
        <div className="dropdown-item d-flex justify-content-between align-items-start">
          <div
            role="button"
            onClick={() => handleMarkAsRead(notif._id)}
            className={`flex-grow-1 pr-2 ${notif.isRead ? "text-muted" : ""}`}
            style={{
              wordWrap: "break-word",
              whiteSpace: "normal",
              fontSize: "0.875rem",
            }}
          >
            <div className="mb-1">
              <i className={`${notif.icon || "fas fa-info-circle"} mr-2`}></i>
              <div className="d-block">{notif.message}</div>
            </div>
            <div className="text-sm text-muted" style={{ fontSize: "0.75rem" }}>
              {moment(notif.createdAt).fromNow()}
            </div>
          </div>
          <div>
            <i
              className="fas fa-times text-danger ml-2 mt-1"
              role="button"
              onClick={() => handleDelete(notif._id)}
            ></i>
          </div>
        </div>
        <div className="dropdown-divider"></div>
      </React.Fragment>
    ));
  };

  return (
    <nav className="main-header navbar navbar-expand navbar-white navbar-light fixed-top">
      <ul className="navbar-nav">
        <li className="nav-item">
          <a className="nav-link" data-widget="pushmenu" href="#" role="button">
            <i className="fas fa-bars"></i>
          </a>
        </li>
      </ul>

      <ul className="navbar-nav ml-auto align-items-center">
        {/* Notifications */}
        <li className="nav-item dropdown">
          <a
            className="nav-link position-relative"
            data-toggle="dropdown"
            href="#"
          >
            <i className="far fa-bell"></i>
            {notifications.some((n) => !n.isRead) && (
              <span
                className="badge badge-danger navbar-badge position-absolute"
                style={{ fontSize: "0.55rem", top: "2px", right: "0px" }}
              >
                {notifications.filter((n) => !n.isRead).length}
              </span>
            )}
          </a>
          <div className="dropdown-menu dropdown-menu-lg dropdown-menu-right">
            <span className="dropdown-item dropdown-header">
              {notifications.length} Notifications
            </span>
            <div className="dropdown-divider"></div>

            {renderNotifications()}

            <div className="dropdown-divider"></div>
            <div className="dropdown-item d-flex justify-content-between">
              <span
                role="button"
                onClick={handleMarkAllAsRead}
                className="text-primary mr-4"
              >
                Mark all as read
              </span>
              <span
                role="button"
                onClick={handleClearAll}
                className="text-danger"
              >
                Clear all
              </span>
            </div>
          </div>
        </li>

        {/* Wallet */}
        <li className="nav-item mr-3">
          <div className="nav-link d-flex align-items-center">
            <i className="fas fa-wallet mr-1 text-success"></i>
            <span className="font-weight-bold">
              Wallet: {formatCurrency(user?.wallet ?? 0)}
            </span>
          </div>
        </li>

        {/* Logout */}
        <li className="nav-item mr-3">
          <button className="nav-link btn btn-link" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </li>

        {/* Theme Toggle */}
        <li className="nav-item pr-2">
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  );
};

export default Header;
