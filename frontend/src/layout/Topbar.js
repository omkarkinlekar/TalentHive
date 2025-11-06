// src/layout/Topbar.js
import React from "react";
import "./dashboard.css";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

export default function Topbar({ onMenuClick, search, setSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hideSearch =
  location.pathname.includes("jobseeker-profile") ||
  location.pathname.includes("employer-profile") ||
  location.pathname.includes("notifications");
  return (
    <header className="topbar">
      <div className="top-left">
        <button className="hamburger" onClick={onMenuClick} aria-label="Open menu">
          ☰
        </button>
        {!hideSearch && (
        <div className="search-wrapper">
          <input
            className="top-search"
            placeholder="Search anything here..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>)}
      </div>
    </header>
  );
}
