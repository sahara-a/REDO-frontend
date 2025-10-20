import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearToken, clearUser } from "../../utils/storage";
import "./Sidebar.css";

export default function Sidebar({ className, closeSidebar }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearToken();
    clearUser();
    navigate("/login");
  };

  return (
    <aside className={className}>
      {/* Close button only on mobile */}
      <button className="close-btn" onClick={closeSidebar}>✖</button>

      <div className="sidebar-logo">REDO</div>
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" onClick={closeSidebar}>📊 Dashboard</NavLink>
        <NavLink to="/users" onClick={closeSidebar}>👥 User Management</NavLink>
        <NavLink to="/quotations" onClick={closeSidebar}>📑 Quotation Management</NavLink>
        <NavLink to="/projects" onClick={closeSidebar}>🏗️ Project Management</NavLink>
      </nav>
      <button className="sidebar-logout" onClick={handleLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}
