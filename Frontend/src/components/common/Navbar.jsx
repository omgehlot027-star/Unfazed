import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePractice } from '../../context/PracticeContext';

export default function Navbar() {
  const { therapist, isAuthenticated, logout } = useAuth();
  const { notify } = usePractice();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const slug = therapist?.slug || 'dr-sharma';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: `/${slug}`, label: 'Book Session' },
    { to: '/dashboard', label: 'Workspace' },
    { to: '/portal', label: 'Client Portal' },
  ];

  function handleLogout() {
    logout();
    setMobileOpen(false);
    notify('You have been logged out.');
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 20c0-6.5 4.5-10 8-12-2.5 5.5-5 8.5-8 12Z" />
              <path d="M12 20c0-5.5-3.5-8.5-7-10 2 4.5 4.2 7 7 10Z" />
              <path d="M12 20V5" />
            </svg>
          </span>
          <span className="brand-wordmark">
            <span className="brand-name">unfazed</span>
            <span className="brand-sub">therapy &amp; care</span>
          </span>
        </Link>

        <nav className="nav-pill-group" aria-label="Primary navigation">
          {navLinks.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-pill-link ${active ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="chip-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <User className="icon-xs" />
                <span>{therapist?.name || 'Account'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="nav-signin-btn"
                style={{ border: 'none', cursor: 'pointer' }}
              >
                <LogOut className="icon-xs" /> Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Log in
              </Link>
              <Link to="/register" className="nav-signin-btn">
                Sign up
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="icon-sm" /> : <Menu className="icon-sm" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {navLinks.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`mobile-drawer-link ${active ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
          {!isAuthenticated ? (
            <div className="flex gap-2 mt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn btn-outline btn-sm flex-1"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="btn btn-primary btn-sm flex-1"
              >
                Sign up
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-sm"
            >
              Log out ({therapist?.name})
            </button>
          )}
        </div>
      )}
    </header>
  );
}
