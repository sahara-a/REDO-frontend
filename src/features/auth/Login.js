import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setToken, setUser } from "../../utils/storage";
import sideImg from "../../assets/redo_login.png";
import "./Login.css";

export default function Login() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ login, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      setToken(data.access_token);
      setUser(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Left panel */}
        <div className="auth-left">
          <div className="brand">REDO Management Tool</div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <h2 className="form-title">Sign In</h2>

            <div className="form-group">
              <label>Email or Username</label>
              <input
                type="text"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="error">{error}</p>}

            <button type="submit" className="btn-primary">Sign In</button>

            <div className="help-row">
              <a href="#" className="muted">Forgot Password?</a>
            </div>
          </form>
        </div>

        {/* Right panel (image) */}
        <div className="auth-right">
          <img src={sideImg} alt="Login illustration" />
        </div>
      </div>
    </div>
  );
}
