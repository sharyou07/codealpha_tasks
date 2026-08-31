import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { UserRole } from '../../types';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface RoleProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles: UserRole[];
}

export const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({
  children,
  allowedRoles
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullPage message="Verifying permissions..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Role-based redirect requirement:
    // If USER tries to access ORGANIZER or ADMIN pages -> /events
    // If ORGANIZER tries to access ADMIN-only pages -> /organizer
    if (user.role === 'USER') {
      return <Navigate to="/events" replace />;
    }
    if (user.role === 'ORGANIZER') {
      return <Navigate to="/organizer" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};
