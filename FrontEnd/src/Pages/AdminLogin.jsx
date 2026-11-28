
import { useState } from "react";
import { loginUser } from "../services/api";
import "../styles/admin-login.css";

function AdminLogin({ onLogin, setPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid login response.");
      }

      if (user.role !== "admin") {
        setError("Access denied. Administrator privileges are required.");
        return;
      }

      localStorage.setItem("urbanTasteToken", token);
      localStorage.setItem("urbanTasteUser", JSON.stringify(user));

      onLogin({ token, user });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-brand">
        <div className="admin-login-logo">U</div>
        <div>
          <h2>urban<span>table</span></h2>
          <p>RESTAURANT MANAGEMENT</p>
        </div>
      </div>

      <div className="admin-login-content">
        <div className="admin-login-left">
          <span className="admin-login-tag">ADMINISTRATION PORTAL</span>

          <h1>
            Welcome back.
            <br />
            <span>Your restaurant,</span>
            <br />
            under control.
          </h1>

          <p>
            Manage orders, reservations, menu items and restaurant
            operations from one secure dashboard.
          </p>

          <div className="admin-login-features">
            <div>✓ Real-time order management</div>
            <div>✓ Reservation management</div>
            <div>✓ Restaurant performance overview</div>
          </div>
        </div>

        <div className="admin-login-card">
          <div className="admin-login-card-heading">
            <span>SECURE ACCESS</span>
            <h2>Admin Sign In</h2>
            <p>Enter your administrator credentials.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="admin-email">Email Address</label>

            <input
              id="admin-email"
              type="email"
              placeholder="admin@urbantaste.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="admin-password">Password</label>

            <div className="admin-password-wrapper">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <div className="admin-login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In to Dashboard →"}
            </button>
          </form>

          <div className="admin-login-security">
            <span>🔒</span>
            Protected administrator access
          </div>

          <button
            className="admin-login-back"
            onClick={() => setPage("menu")}
          >
            ← Return to restaurant
          </button>
        </div>
      </div>

      <footer className="admin-login-footer">
        © {new Date().getFullYear()} Urban Taste. All rights reserved.
      </footer>
    </div>
  );
}

export default AdminLogin;
