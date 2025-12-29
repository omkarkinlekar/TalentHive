// src/context/SocketContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || window.location.origin; // adjust if needed
const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState(null); // simple transient toast

  // load initial notifications from API
  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications", { credentials: "include", headers: { "Content-Type": "application/json", "x-user-id": JSON.parse(sessionStorage.getItem("loginData") || "null")?.id }});
      if (!res.ok) throw new Error("Failed to get notifications");
      const json = await res.json();
      setNotifications(json.notifications || []);
      setUnreadCount((json.notifications || []).filter(n => !n.isRead).length);
    } catch (err) {
      console.error("fetchNotifications:", err);
    }
  };

  const clearNotifications = async () => {
    try {
      // Optional: if you have an API endpoint for this
      await fetch("/api/notifications/clear", { method: "DELETE" });
    } catch (error) {
      console.error("Failed to clear notifications:", error);
    } finally {
      setNotifications([]); // clear locally
    }
  };

  useEffect(() => {
    // init socket
    const s = io(SOCKET_URL);
    setSocket(s);

    // register user if logged in
    const saved = JSON.parse(sessionStorage.getItem("loginData") || "null");
    const userId = saved?.id;
    if (userId) {
      s.emit("register", userId);
    }

    // handle incoming notifications
    s.on("new-notification", (notif) => {
      // push to local list
      setNotifications(prev => [notif, ...prev]);
      setUnreadCount(prev => prev + 1);

      // show transient toast
      setToast(notif);
      // clear toast after 4s
      setTimeout(() => setToast(null), 4000);
    });

    // cleanup
    return () => {
      s.disconnect();
      setSocket(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // fetch on mount (and whenever logged-in user changes)
    const saved = JSON.parse(sessionStorage.getItem("loginData") || "null");
    if (saved?.id) fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markAsRead = async (id) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-user-id": JSON.parse(sessionStorage.getItem("loginData") || "null")?.id },
      });
      if (!res.ok) throw new Error("Failed");
      const { notification } = await res.json();
      setNotifications(prev => prev.map(n => (n._id === id ? notification : n)));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("markAsRead:", err);
    }
  };

  const markAllReadLocal = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, fetchNotifications, markAsRead, markAllReadLocal, clearNotifications}}>
      {children}
      {toast && <NotificationToast notification={toast} />}
    </SocketContext.Provider>
  );
};

// Simple toast component
const NotificationToast = ({ notification }) => {
  return (
    <div style={{
      position: "fixed",
      right: 20,
      bottom: 20,
      zIndex: 9999,
      background: "linear-gradient(90deg,#0b72ff,#5a7dff)",
      color: "#fff",
      padding: "12px 16px",
      borderRadius: 10,
      boxShadow: "0 6px 24px rgba(11,114,255,0.2)",
      maxWidth: 320,
    }}>
      <strong style={{ display: "block", marginBottom: 6 }}>{notification.title || "Notification"}</strong>
      <div style={{ fontSize: 13 }}>{notification.body || notification.message}</div>
    </div>
  );
};
