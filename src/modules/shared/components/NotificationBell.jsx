import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { getNotifications, markAllAsRead, markAsRead } from "../services/notificationApi";

function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await getNotifications();
      setNotifications(res.data || []);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  return (
    <div style={container} ref={dropdownRef}>
      <button
        type="button"
        style={bellButton}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && <span style={badge}>{unreadCount}</span>}
      </button>

      {isOpen && (
        <div style={dropdown}>
          <div style={header}>
            <h3 style={title}>Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllAsRead} style={markAllButton}>
                Mark all as read
              </button>
            )}
          </div>

          <div style={list}>
            {notifications.length === 0 ? (
              <div style={emptyState}>No notifications yet</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    ...item,
                    background: n.is_read ? "transparent" : "rgba(99, 91, 255, 0.05)",
                  }}
                  onClick={() => handleMarkAsRead(n.id)}
                >
                  <div style={itemTop}>
                    <span style={itemTitle}>{n.title}</span>
                    <span style={itemDate}>
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={itemMessage}>{n.message}</p>
                  {n.link && (
                    <Link to={n.link} style={itemLink} onClick={() => setIsOpen(false)}>
                      View Details
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const container = {
  position: "relative",
  display: "flex",
  alignItems: "center",
};

const bellButton = {
  position: "relative",
  background: "rgba(255, 255, 255, 0.06)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  color: "#FFFFFF",
  width: "36px",
  height: "36px",
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const badge = {
  position: "absolute",
  top: "-2px",
  right: "-2px",
  background: "#EF4444",
  color: "white",
  fontSize: "10px",
  fontWeight: 900,
  minWidth: "16px",
  height: "16px",
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  border: "2px solid #081225",
  padding: "0 2px",
};

const dropdown = {
  position: "absolute",
  top: "calc(100% + 12px)",
  right: 0,
  width: "320px",
  maxHeight: "480px",
  background: "#FFFFFF",
  borderRadius: "20px",
  boxShadow: "0 24px 48px rgba(15, 23, 42, 0.18)",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  zIndex: 150,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

const header = {
  padding: "16px",
  borderBottom: "1px solid #F1F5F9",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const title = {
  margin: 0,
  fontSize: "14px",
  fontWeight: 800,
  color: "#0F172A",
};

const markAllButton = {
  background: "none",
  border: "none",
  color: "#635BFF",
  fontSize: "12px",
  fontWeight: 700,
  cursor: "pointer",
  padding: 0,
};

const list = {
  overflowY: "auto",
  padding: "8px",
};

const emptyState = {
  padding: "32px 16px",
  textAlign: "center",
  color: "#64748B",
  fontSize: "13px",
};

const item = {
  padding: "12px",
  borderRadius: "14px",
  marginBottom: "4px",
  cursor: "pointer",
  transition: "background 0.2s ease",
};

const itemTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "4px",
};

const itemTitle = {
  fontSize: "13px",
  fontWeight: 800,
  color: "#1E293B",
};

const itemDate = {
  fontSize: "10px",
  color: "#94A3B8",
};

const itemMessage = {
  margin: 0,
  fontSize: "12px",
  color: "#475569",
  lineHeight: 1.5,
};

const itemLink = {
  display: "inline-block",
  marginTop: "8px",
  fontSize: "12px",
  fontWeight: 700,
  color: "#635BFF",
  textDecoration: "none",
};

export default NotificationBell;
