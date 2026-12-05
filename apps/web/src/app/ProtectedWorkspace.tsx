import { Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { WorkspaceApp } from './WorkspaceApp';

function ProtectedWorkspaceContent() {
  const { user, loading } = useAuth();
  if (loading) return <main className="auth-state" aria-live="polite">Restoring your session…</main>;
  return user ? <WorkspaceApp /> : <Navigate to="/auth" replace />;
}

export default function ProtectedWorkspace() {
  return <AuthProvider><ProtectedWorkspaceContent /></AuthProvider>;
}
