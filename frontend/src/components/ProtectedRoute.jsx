import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children, allowedPermissions }) {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fafc' }}>
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 animate-spin mx-auto mb-4" style={{ borderColor: '#45b85f', borderTopColor: 'transparent' }} />
        <p className="text-sm" style={{ color: '#94a3b8' }}>Loading...</p>
      </div>
    </div>
  );
  if (!isAuthenticated) {
    return <Navigate to="/dashboard/login" replace />;
  }
  if (allowedPermissions && !allowedPermissions.every((permission) => Boolean(user?.permissions?.[permission]))) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
