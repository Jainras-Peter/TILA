import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';
import './Navbar.css';

export function Navbar() {
  const { ready, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      className="landing-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}
    >
      <div className="landing-container landing-header__inner">
        <Wordmark onClick={closeMenu} />

        <button
          ref={menuButton}
          type="button"
          className="landing-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="landing-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
          <span className="landing-menu-toggle__icon" aria-hidden="true" />
        </button>

        <nav
          id="landing-navigation"
          className="landing-navigation"
          aria-label="Main navigation"
          data-open={menuOpen}
        >
          <div className="landing-navigation__sections">
            <Link to="#use-cases" onClick={closeMenu}>How it works</Link>
            <Link to="#features" onClick={closeMenu}>Tutor example</Link>
          </div>

          <div className="landing-navigation__account" aria-busy={!ready}>
            {ready && (user ? (
              <Link to="/dashboard" className="landing-account-link" onClick={closeMenu}>Dashboard</Link>
            ) : (
              <>
                <Link to="/auth/login" onClick={closeMenu}>Log in</Link>
                <Link to="/auth/register" className="landing-account-link" onClick={closeMenu}>
                  Create account
                </Link>
              </>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
