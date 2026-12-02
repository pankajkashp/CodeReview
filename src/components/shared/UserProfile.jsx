import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function UserProfile({ user, onLogout, onBack, setActivePanel, activePanel }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const userInitial = user?.user_metadata?.full_name?.[0] || user?.email?.[0].toUpperCase() || "?";
  const userAvatar = user?.user_metadata?.avatar_url;

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <div className="user-profile" ref={menuRef}>
      <button
        type="button"
        className="user-avatar-btn"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="Open account menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {userAvatar ? <img src={userAvatar} alt="" /> : <span>{userInitial}</span>}
      </button>

      <div className={`user-profile-menu ${menuOpen ? 'open' : ''}`} role="menu">
        <div className="user-profile-email">
          {user.email}
        </div>
        <div className="menu-divider" />

        {/* DASHBOARD NAVIGATION */}
        {setActivePanel && (
          <>
            <button
              className={activePanel === 'dashboard' ? 'active-menu' : ''}
              onClick={() => { setMenuOpen(false); setActivePanel("dashboard"); }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              Editor
            </button>
            <button
              className={activePanel === 'history' ? 'active-menu' : ''}
              onClick={() => { setMenuOpen(false); setActivePanel("history"); }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              History
            </button>
            <div className="menu-divider" />
          </>
        )}

        <button onClick={() => { setMenuOpen(false); navigate("/profile"); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          Profile
        </button>

        <button onClick={() => { setMenuOpen(false); navigate("/about"); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          About
        </button>

        {onBack && (
          <button onClick={() => { setMenuOpen(false); onBack(); }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Back to home
          </button>
        )}

        <div className="menu-divider" />
        <button
          onClick={() => { setMenuOpen(false); onLogout(); }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
            <line x1="12" y1="2" x2="12" y2="12"></line>
          </svg>
          Sign out
        </button>
      </div>
    </div>
  );
}
