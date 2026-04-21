import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fafc' }}>
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 animate-spin mx-auto mb-4" style={{ borderColor: '#66b5de', borderTopColor: 'transparent' }} />
        <p className="text-sm" style={{ color: '#94a3b8' }}>Loading...</p>
      </div>
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/dashboard/login" replace />;
}
