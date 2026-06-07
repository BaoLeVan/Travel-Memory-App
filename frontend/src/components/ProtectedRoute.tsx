import { ReactNode } from 'react';
import { Redirect, Route, RouteProps, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';

interface ProtectedRouteProps extends RouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children, ...rest }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  return (
    <Route
      {...rest}
      render={() =>
        isAuthenticated ? children : <Redirect to={{ pathname: '/login', state: { from: location } }} />
      }
    />
  );
}
