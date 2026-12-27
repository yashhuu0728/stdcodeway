import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Strict route guard for authenticated and admin-only routes.
 * Fails closed and redirects silently to avoid leaking hidden route structure.
 */
export default function ProtectedRoute({
  children,
  requireAuth = false,
  requireAdmin = false,
  fallback = '/',
}) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return null;
  }

  if (requireAdmin && (!user || !isAdmin)) {
    return <Navigate to={fallback} replace />;
  }

  if (requireAuth && !user) {
    return <Navigate to={fallback} replace />;
  }

  return children;
}
