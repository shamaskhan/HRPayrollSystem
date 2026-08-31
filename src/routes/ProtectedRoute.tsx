import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

/**
 * React Router's answer to Angular's CanActivate route guard (see the
 * interview-prep doc's Angular section) — same concept, different
 * mechanism: a wrapper component instead of a class implementing an
 * interface. Unauthenticated users get redirected before the nested
 * routes ever render.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
