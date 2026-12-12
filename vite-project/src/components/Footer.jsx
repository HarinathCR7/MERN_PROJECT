import { Link } from "react-router";
import "../styles/Footer.css";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>Sports Event Registration</h4>
          <p>Your complete solution for managing sports events, tournaments, and teams.</p>
        </div>
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/tournaments">Tournaments</Link></li>
            <li><Link to="/register">Register</Link></li>
            <li><Link to="/">Login</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Contact</h4>
          <p>Email: sportseventreg@gmail.com</p>
        </div>
        <div className="footer-section">
          <h4>Follow Us</h4>
          <ul className="social-links">
            <li><a href="#facebook">Facebook</a></li>
            <li><a href="#instagram">Instagram</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {currentYear} Sports Event Registration System. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
