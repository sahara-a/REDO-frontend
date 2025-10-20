import React from "react";
import { getUser } from "../../utils/storage";
import "./Header.css";

export default function Header({ toggleSidebar }) {
  const user = getUser();

  return (
    <header className="header">
      <button className="menu-btn" onClick={toggleSidebar}>☰</button>
      <h2>REDO Management Tool</h2>
      <div className="header-user">
        Welcome, <strong>{user?.username || user?.email}</strong>
      </div>
    </header>
  );
}
