// src/components/NotificationBell.jsx
import React, { useState } from "react";
import { useSocket } from "../context/SocketContext";
import { useNavigate } from "react-router-dom";

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead } = useSocket();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleClick = (n) => {
    // mark read
    if (!n.isRead) markAsRead(n._id);
    // navigate if there's a link
    if (n.link) navigate(n.link);
    setOpen(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(v => !v)} style={{ background: "transparent", border: "none", cursor: "pointer", position: "relative" }} title="Notifications">
        <span style={{ fontSize: 20 }}>🔔</span>
        {unreadCount > 0 && (
          <span style={{
            position: "absolute",
            top: -6,
            right: -6,
            background: "#ef4444",
            color: "#fff",
            borderRadius: "50%",
            padding: "2px 6px",
            fontSize: 12,
            fontWeight: 700
          }}>{unreadCount}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: "absolute",
          right: 0,
          marginTop: 8,
          width: 360,
          maxHeight: 420,
          overflow: "auto",
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
          zIndex: 9999,
        }}>
          <div style={{ padding: 12, borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>Notifications</strong>
            <button onClick={() => setOpen(false)} style={{ border: "none", background: "transparent", cursor: "pointer" }}>✕</button>
          </div>

          {notifications.length === 0 && <div style={{ padding: 12 }}>No notifications</div>}
          {notifications.map(n => (
            <div key={n._id} onClick={() => handleClick(n)} style={{ padding: 12, borderBottom: "1px solid #f3f4f6", cursor: "pointer", background: n.isRead ? "#fff" : "rgba(11,114,255,0.03)" }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{n.title || n.message}</div>
              <div style={{ fontSize: 12, color: "#374151" }}>{n.body}</div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>{new Date(n.createdAt).toLocaleString()}</div>
            </div>
          ))}
          <div style={{ padding: 8, textAlign: "center" }}>
            <button onClick={() => navigate("/notifications")} style={{ background: "transparent", border: "none", color: "#0b72ff", cursor: "pointer" }}>Open full</button>
          </div>
        </div>
      )}
    </div>
  );
}
