import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// Usage: <ProtectedRoute><Page /></ProtectedRoute>
// Optional: <ProtectedRoute roles={['admin']}>...</ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  const userRole = user.role ?? user.role_name;
  if (roles && !roles.includes(userRole)) return <Navigate to="/" replace />;
  return children;
}
