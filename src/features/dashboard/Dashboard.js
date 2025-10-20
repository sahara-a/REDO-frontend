import React from "react";
import { logout } from "../../api/authApi";
import { clearToken, clearUser } from "../../utils/storage";

export default function Dashboard({ user, onLogout }) {
  const handleLogout = async () => {
    await logout();
    clearToken();
    clearUser();
    onLogout();
  };

  return (
    <div>
      <h2>Welcome, {user.username}</h2>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
