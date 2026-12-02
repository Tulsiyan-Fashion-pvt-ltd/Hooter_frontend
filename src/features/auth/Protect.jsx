/**
 * Protect Route Guard
 * Renders children if user is authenticated; otherwise redirects to /login preserving query params.
 */

import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuthSession } from './useAuthSession';

export function Protect({ children }) {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loading } = useAuthSession();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    return children;
  }

  const querySuffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
  return <Navigate to={`/login${querySuffix}`} replace />;
}

export default Protect;
