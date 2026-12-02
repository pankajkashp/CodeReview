import { UserProfile } from "../shared/UserProfile.jsx";
import { Link, NavLink } from "react-router-dom";
import { BrandMark } from "./BrandMark.jsx";
import { useScrolled } from "../../lib/useScrolled.js";

export function TopNavigation({ user, onLoginClick, onLogout }) {
  const scrolled = useScrolled();

  return (
    <header className={`top-navigation ${scrolled ? "is-scrolled" : ""}`}>
      <Link className="brand" to="/" aria-label="CodeSage home">
        <BrandMark />
        <span className="brand-name">CodeSage</span>
      </Link>

      <nav aria-label="Main">
        <NavLink to="/about" className="nav-link">
          About
        </NavLink>
        {user && (
          <NavLink to="/dashboard" className="nav-link">
            Dashboard
          </NavLink>
        )}
        <div className="nav-actions">
          {user ? (
            <UserProfile user={user} onLogout={onLogout} />
          ) : (
            <button type="button" className="nav-signin-btn" onClick={onLoginClick}>
              Sign in
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
