import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      style={{
        fontSize: 14,
        fontWeight: 500,
        color: isActive(to) ? 'var(--text)' : 'var(--text-2)',
        padding: '6px 10px',
        borderRadius: 6,
        background: isActive(to) ? 'var(--bg-hover)' : 'transparent',
        transition: 'all 0.15s'
      }}
    >
      {label}
    </Link>
  );

  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      background: 'rgba(15,17,23,0.92)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 30, height: 30,
            background: 'linear-gradient(135deg, #6C63FF, #a78bfa)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 800, color: '#fff'
          }}>T</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>
            TailorFit <span style={{ color: 'var(--accent)' }}>AI</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {user ? (
            <>
              {navLink('/dashboard', 'Dashboard')}
              {navLink('/jobs', 'Find Jobs')}
              {navLink('/coach', 'Coach')}
              {navLink('/pricing', 'Pricing')}
            </>
          ) : (
            <>
              {navLink('/pricing', 'Pricing')}
            </>
          )}
        </nav>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {user ? (
            <>
              <div className="badge badge-accent hide-mobile">
                {user.plan === 'unlimited' ? '∞ Unlimited' : `${user.credits} credits`}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
