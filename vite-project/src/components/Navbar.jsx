import { Link, useNavigate, useLocation } from "react-router";
import "../styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  useLocation();
  const token = localStorage.getItem("token");
  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/tournaments" className="navbar-brand">
          <i className="fas fa-trophy" aria-hidden="true"></i>
          <span>Sports Event Registry</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/tournaments" className="navbar-link">
            <i className="fas fa-list" aria-hidden="true"></i>
            Tournaments
          </Link>

          {!token ? (
            <div className="navbar-auth">
              <Link to="/" className="navbar-link">
                <i className="fas fa-sign-in-alt" aria-hidden="true"></i>
                Login
              </Link>
              <Link to="/register" className="navbar-link navbar-link-register">
                <i className="fas fa-user-plus" aria-hidden="true"></i>
                Register
              </Link>
            </div>
          ) : (
            <div className="navbar-auth">
              {user?.role === "admin" && (
                <Link to="/create-tournament" className="navbar-link">
                  <i className="fas fa-plus" aria-hidden="true"></i>
                  New Tournament
                </Link>
              )}
              <div className="navbar-user">
                <span className="navbar-username">
                  <i className="fas fa-user-circle" aria-hidden="true"></i>
                  {user?.name || "User"}
                </span>
                <button type="button" onClick={logout} className="navbar-logout">
                  <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
