import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { CalendarDays, Menu, X, UserRound, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const admin = user?.role === 'admin';
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    setOpen(false);
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
    const names = {
      '/login': 'Sign in',
      '/register': 'Register',
      '/booking': 'Book an appointment',
      '/my-bookings': 'My bookings',
      '/profile': 'Profile',
      '/admin': 'Dashboard',
      '/reports': 'Reports',
    };
    document.title = (names[location.pathname] || 'Beauty & Wellness') + ' | Salon Abeela';
  }, [location]);
  useEffect(() => {
    if (!open) return;
    const escape = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  return (
    <header className="site-head">
      <nav aria-label="Main" className="site-bar">
        <Link to="/" className="wordmark">
          <img src="/favicon.svg" alt="" width="40" height="40" />
          Salon Abeela
        </Link>
        {open && (
          <button
            className="veil"
            tabIndex={-1}
            aria-label="Dismiss navigation"
            onClick={() => setOpen(false)}
          />
        )}
        <div
          className={'site-links ' + (open ? 'expanded' : '')}
          id="main-menu"
          onClick={() => setOpen(false)}
        >
          <Link className={location.pathname === '/' && !location.hash ? 'current' : ''} to="/">
            Home
          </Link>
          {admin ? (
            <>
              <NavLink to="/admin">Dashboard</NavLink>
              <NavLink to="/reports">Reports</NavLink>
            </>
          ) : (
            <>
              {[
                ['services', 'Services'],
                ['about', 'About'],
                ['contact', 'Visit us'],
              ].map(([id, name]) => (
                <Link
                  key={id}
                  className={location.hash === '#' + id ? 'current' : ''}
                  to={'/#' + id}
                >
                  {name}
                </Link>
              ))}
              {user && <NavLink to="/my-bookings">My bookings</NavLink>}
            </>
          )}
          <NavLink className="account" to={user ? '/profile' : '/login'}>
            <UserRound size={17} />
            {user ? 'Profile' : 'Sign in'}
          </NavLink>
          {user && (
            <button
              className="exit"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut size={16} />
              Sign out
            </button>
          )}
        </div>
        <Link className="book-action" to={admin ? '/admin' : '/booking'}>
          <CalendarDays size={17} />
          {admin ? 'Manage visits' : 'Book now'}
        </Link>
        <button
          ref={toggle}
          className="nav-toggle"
          aria-label="Menu"
          aria-controls="main-menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}
