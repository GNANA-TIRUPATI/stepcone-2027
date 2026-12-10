import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Moon, ShieldCheck, Sun, User as UserIcon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Events' },
  { to: '/about', label: 'About' },
  { to: '/team', label: 'Team' },
  { to: '/register', label: 'Register' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { mode, toggleMode } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`nb ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="nb-inner">
          <Link to="/" className="nb-logo" aria-label="STEPCONE 2027 Home">
            <img src="/assets/stepcone_favicon.png" alt="STEPCONE 2027 Crest" width={38} height={38} />
            <span className="nb-logo-text">
              <span className="nb-logo-title">STEPCONE 2027</span>
              <span className="nb-logo-sub">Genesis to Regenesis</span>
            </span>
          </Link>

          <nav className="nb-pill" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nb-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nb-actions">
            <button
              type="button"
              className="ts"
              onClick={toggleMode}
              aria-label={`Switch to ${mode === 'classic' ? 'light' : 'dark'} theme`}
              title={`Theme: ${mode === 'classic' ? 'Classic Dark' : 'Light'}`}
            >
              <span className="ts-thumb" aria-hidden="true">
                {mode === 'classic' ? <Moon size={14} /> : <Sun size={14} />}
              </span>
              <span className="d-none d-sm-inline">{mode === 'classic' ? 'Dark' : 'Light'}</span>
            </button>

            {user?.role === 'admin' && (
              <Link to="/admin" className="nb-account" aria-label="Admin Console">
                <span className="nb-account-ico">
                  <ShieldCheck size={15} />
                </span>
                <span className="nb-account-label">Admin</span>
              </Link>
            )}

            <Link
              to={user ? '/profile' : '/login'}
              className="nb-account"
              aria-label={user ? 'Participant Dashboard' : 'Participant Login'}
            >
              <span className="nb-account-ico">
                <UserIcon size={15} />
              </span>
              <span className="nb-account-label">{user ? user.name.split(' ')[0] : 'Login'}</span>
            </Link>

            <button
              type="button"
              className="nb-toggle"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-sheet"
              aria-label="Toggle navigation menu"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <i />
              <i />
              <i />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <nav id="mobile-nav-sheet" className="nb-sheet" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nb-sheet-link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to={user ? '/profile' : '/login'}
            className={({ isActive }) => `nb-sheet-link ${isActive ? 'is-active' : ''}`}
          >
            {user ? 'My Dashboard' : 'Participant Login'}
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nb-sheet-link ${isActive ? 'is-active' : ''}`}
            >
              Admin Console
            </NavLink>
          )}
          <Link to="/register" className="nb-sheet-cta">
            Register for STEPCONE 2027
          </Link>
        </nav>
      )}
    </>
  );
}
