// src/layout/Sidebar.js
import React from "react";
import { NavLink } from "react-router-dom";
import {
  RiDashboardLine,
  RiFileListLine,
  RiMessage3Line,
  RiSearchLine,
} from "react-icons/ri";
import "./dashboard.css";

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`slide-sidebar ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="sidebar-inner">

        {/* TOP BRAND + CLOSE */}
        <div className="brand">
          <div className="logo"><img src="/logo.png" /></div>
          <button className="sidebar-close" onClick={onClose}>✕</button>
        </div>

        {/* MAIN LINKS */}
        <nav className="side-nav">

          <NavLink to="/dashboard" className="side-link" activeclassname="active">
            <RiDashboardLine className="icon" /> Dashboard
          </NavLink>

          <NavLink to="/applications" className="side-link">
            <RiFileListLine className="icon" /> My Application
          </NavLink>

          <NavLink to="/notifications" className="side-link">
            <RiMessage3Line className="icon" /> Notifications
          </NavLink>

          <NavLink to="/jobs" className="side-link">
            <RiSearchLine className="icon" /> Job Search
          </NavLink>
        </nav>
      </div>
    </aside>
  );
}
