import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import {
  Calendar,
  Sparkles,
  Ticket,
  LayoutDashboard,
  PlusCircle,
  ShieldAlert,
  LogOut,
  LogIn,
  UserPlus,
  User as UserIcon
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('You have been logged out successfully', 'info');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="brand-logo" id="nav-brand-logo">
          <Sparkles size={24} style={{ color: '#6366F1' }} />
          <span>EventHub</span>
          <span className="brand-badge">2026</span>
        </Link>

        {/* Navigation Links */}
        <nav className="nav-links" id="nav-menu">
          <NavLink
            to="/events"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            id="nav-link-events"
          >
            <Calendar size={16} />
            <span>Explore Events</span>
          </NavLink>

          {isAuthenticated && user?.role === 'USER' && (
            <NavLink
              to="/my-registrations"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              id="nav-link-my-registrations"
            >
              <Ticket size={16} />
              <span>My Registrations</span>
            </NavLink>
          )}

          {isAuthenticated && (user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
            <>
              <NavLink
                to="/organizer"
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                id="nav-link-organizer-dashboard"
              >
                <LayoutDashboard size={16} />
                <span>Organizer Hub</span>
              </NavLink>

              <NavLink
                to="/organizer/events"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                id="nav-link-manage-events"
              >
                <Calendar size={16} />
                <span>Manage Events</span>
              </NavLink>

              <NavLink
                to="/organizer/events/create"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                id="nav-link-create-event"
              >
                <PlusCircle size={16} />
                <span>Create Event</span>
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              id="nav-link-admin"
            >
              <ShieldAlert size={16} />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        {/* Auth / Profile Actions */}
        <div className="user-profile-menu">
          {isAuthenticated && user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div className="user-tag">
                <span className="user-name">{user.name}</span>
                <span className="user-role-badge">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                id="btn-nav-logout"
                title="Log out"
                style={{ gap: '0.35rem' }}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm" id="btn-nav-login">
                <LogIn size={15} />
                <span>Sign In</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" id="btn-nav-register">
                <UserPlus size={15} />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
