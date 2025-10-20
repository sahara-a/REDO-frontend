import React, { useState } from "react";
import Login from "../features/auth/Login";
import { getUser } from "../utils/storage";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    navigate("/dashboard");
  };

  return <Login onLogin={handleLogin} />;
}
