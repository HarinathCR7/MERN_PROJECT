import { useState } from "react";
import { useNavigate, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import "../styles/AuthPages.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      const msg = "Email and password are required";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }
      setError("");
      addToast({ type: "success", message: "Logged in successfully!" });
      navigate("/tournaments");
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
      addToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
            <h2>Welcome Back</h2>
            <p>Sign in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="auth-form">
            {error && (
              <div className="error" role="alert" aria-live="polite">
                <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email"><i className="fas fa-envelope" aria-hidden="true"></i> Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password"><i className="fas fa-lock" aria-hidden="true"></i> Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <><i className="fas fa-spinner fa-spin" aria-hidden="true"></i> Logging in...</>
              ) : (
                <><i className="fas fa-arrow-right" aria-hidden="true"></i> Login</>
              )}
            </button>

            <div className="auth-footer">
              <p>Don't have an account? <Link to="/register">Register here</Link></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
