// src/pages/Notifications.jsx
import React, { useEffect, useState } from "react";
import { useSocket } from "../context/SocketContext";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import { Link } from "react-router-dom";

export default function NotificationsPage() {
  const { notifications, fetchNotifications, markAsRead, clearNotifications} = useSocket();
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetchNotifications().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;

  const handleClearAll = async () => {
    if (window.confirm("Are you sure you want to clear all notifications?")) {
      try {
        await clearNotifications(); // 🔹 call the SocketContext function
      } catch (error) {
        console.error("Error clearing notifications:", error);
      }
    }
  };

  return (
    <div style={{display:"flex",flexDirection:"column",minHeight: "100vh" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className={`overlay ${sidebarOpen ? "visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      {/* Topbar + Create button inline */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingRight: "20px" }}>
        <Topbar onMenuClick={() => setSidebarOpen(true)} search={search} setSearch={setSearch} />
      </div>
      <div style={{ padding: 20, maxWidth: 900, margin: "0 auto",flex: "1" }}>
        <h2>Notifications</h2>
          {notifications.length > 0 && (
          <button
            onClick={handleClearAll}
            style={{
              backgroundColor: "#ef4444",
              color: "#fff",
              padding: "8px 14px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Clear All
          </button>
        )}
        {notifications.length === 0 && <p>No notifications yet.</p>}
        <div style={{ display: "grid", gap: 10 }}>
          {notifications.map(n => (
            <div key={n._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: 12, borderRadius: 8, background: n.isRead ? "#fff" : "linear-gradient(90deg,#f0f9ff,#eef2ff)", boxShadow: "0 6px 20px rgba(2,6,24,0.04)" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{n.title || n.message}</div>
                <div style={{ marginTop: 6 }}>{n.body}</div>
                <div style={{ fontSize: 12, color: "#6b7280", marginTop: 8 }}>{new Date(n.createdAt).toLocaleString()}</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {!n.isRead && <button onClick={() => markAsRead(n._id)} style={{ background: "#0b72ff", color: "#fff", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>Mark read</button>}
                {n.link && <a href={n.link} style={{ textDecoration: "none", color: "#0b72ff" }}>Open</a>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer></Footer>
      {!isLoggedIn && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999, backdropFilter: "blur(4px)" }}>
            <div style={{ backgroundColor: "#fff", padding: "25px 35px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", textAlign: "center", width: "400px" }}>
              <h2 style={{ marginBottom: "10px" }}>Login Required</h2>
              <p>You must log in to view Notifications.</p>
              <Link to="/login" style={{ backgroundColor: "#2563eb", color: "#fff", padding: "10px 20px", borderRadius: "6px", textDecoration: "none", fontWeight: "bold", display: "inline-block", marginTop: "15px" }}>
                Go to Login
              </Link>
            </div>
          </div>
        )}
    </div>
  );
}
