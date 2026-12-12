import { useState } from "react";
import { useNavigate, Link } from "react-router";
import API from "../services/api";
import { useToast } from "../context/useToast";
import "../styles/AuthPages.css";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      const msg = "All fields are required";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    if (form.password.length < 6) {
      const msg = "Password must be at least 6 characters";
      setError(msg);
      addToast({ type: "warning", message: msg });
      return;
    }

    try {
      setLoading(true);
      await API.post("/auth/register", form);
      setError("");
      addToast({ type: "success", message: "Registered successfully! Redirecting to login..." });
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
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
            <i className="fas fa-user-plus" aria-hidden="true"></i>
            <h2>Join Us</h2>
            <p>Create your account</p>
          </div>

          <form onSubmit={submit} className="auth-form">
            {error && (
              <div className="error" role="alert" aria-live="polite">
                <i className="fas fa-exclamation-circle" aria-hidden="true"></i> {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="name"><i className="fas fa-user" aria-hidden="true"></i> Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email"><i className="fas fa-envelope" aria-hidden="true"></i> Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password"><i className="fas fa-lock" aria-hidden="true"></i> Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <><i className="fas fa-spinner fa-spin" aria-hidden="true"></i> Registering...</>
              ) : (
                <><i className="fas fa-user-plus" aria-hidden="true"></i> Create Account</>
              )}
            </button>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/">Login here</Link></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
