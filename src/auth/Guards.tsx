import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { Logo } from '../components/ui';

function LoadingScreen() {
  return (
    <div className="auth-loading">
      <Logo />
      <span className="auth-loading-line" />
      <p>Checking your workspace…</p>
    </div>
  );
}

export function AppGuard({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'client') return <Navigate to="/portal" replace />;
  return <>{children}</>;
}

export function PortalGuard({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
