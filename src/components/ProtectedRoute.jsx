import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their correct dashboard
    if (user.role === 'ROLE_STUDENT') return <Navigate to="/student" replace />;
    if (user.role === 'ROLE_OWNER')   return <Navigate to="/owner" replace />;
    if (user.role === 'ROLE_SUPER_ADMIN') return <Navigate to="/admin" replace />;
  }

  return children;
}
