import React, { useState } from "react";
import { Dropdown, Offcanvas, Button } from "react-bootstrap";
import moment from "moment";
import useNotifications from "../../hooks/useNotifications";
import { useIsMobile } from "../../hooks/useMediaQuery";
import EmptyState from "./EmptyState";
import { SkeletonList } from "./Skeleton";

const NotificationList = ({ items, loading, onRead, onDelete }) => {
  if (loading) return <div className="p-3"><SkeletonList rows={3} /></div>;
  if (items.length === 0) {
    return (
      <EmptyState
        icon="fas fa-bell-slash"
        title="You're all caught up"
        message="Updates about your bets, deposits and withdrawals will show up here."
      />
    );
  }

  return (
    <ul className="kx-notif-list">
      {items.map((n) => (
        <li key={n._id} className={n.isRead ? "" : "is-unread"}>
          <span className="kx-notif-icon" aria-hidden="true">
            <i className={n.icon || "fas fa-circle-info"}></i>
          </span>
          <button
            type="button"
            className="kx-notif-body"
            onClick={() => !n.isRead && onRead(n._id)}
            aria-label={n.isRead ? n.message : `${n.message}. Mark as read`}
          >
            {n.message}
            <span className="kx-notif-time">{moment(n.createdAt).fromNow()}</span>
          </button>
          <button
            type="button"
            className="kx-icon-btn"
            onClick={() => onDelete(n._id)}
            aria-label="Delete notification"
          >
            <i className="fas fa-xmark" aria-hidden="true"></i>
          </button>
        </li>
      ))}
    </ul>
  );
};

const BellButton = React.forwardRef(({ unread, onClick }, ref) => (
  <button
    ref={ref}
    type="button"
    className="kx-icon-btn"
    onClick={(e) => {
      e.preventDefault();
      onClick(e);
    }}
    aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
  >
    <i className="far fa-bell" aria-hidden="true"></i>
    {unread > 0 && <span className="kx-dot-badge">{unread > 99 ? "99+" : unread}</span>}
  </button>
));
BellButton.displayName = "BellButton";

const NotificationBell = () => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const { notifications, loading, unreadCount, markAsRead, remove, markAllAsRead, clearAll } =
    useNotifications();

  const head = (
    <div className="kx-notif-head">
      <h2>
        Notifications{" "}
        {unreadCount > 0 && <span className="badge rounded-pill text-bg-primary">{unreadCount}</span>}
      </h2>
      <Button variant="link" size="sm" onClick={markAllAsRead} disabled={unreadCount === 0}>
        Mark all read
      </Button>
    </div>
  );

  const list = (
    <NotificationList items={notifications} loading={loading} onRead={markAsRead} onDelete={remove} />
  );

  const foot = notifications.length > 0 && (
    <div className="kx-notif-foot">
      <Button variant="link" size="sm" className="text-danger" onClick={clearAll}>
        <i className="fas fa-trash-can me-1" aria-hidden="true"></i>Clear all
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <BellButton unread={unreadCount} onClick={() => setOpen(true)} />
        <Offcanvas
          show={open}
          onHide={() => setOpen(false)}
          placement="end"
          className="kx-fullscreen-panel"
          aria-label="Notifications"
        >
          <div className="kx-panel-top">
            <button
              type="button"
              className="kx-icon-btn ms-1"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
            >
              <i className="fas fa-arrow-left" aria-hidden="true"></i>
            </button>
            <div className="flex-grow-1">{head}</div>
          </div>
          <div className="overflow-auto flex-grow-1">{list}</div>
          {foot}
        </Offcanvas>
      </>
    );
  }

  return (
    <Dropdown align="end" show={open} onToggle={(next) => setOpen(next)} autoClose="outside">
      <Dropdown.Toggle as={BellButton} unread={unreadCount} />
      <Dropdown.Menu className="kx-notif-menu">
        {head}
        {list}
        {foot}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationBell;
