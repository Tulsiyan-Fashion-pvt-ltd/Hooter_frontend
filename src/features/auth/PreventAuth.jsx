/**
 * PreventAuth Route Guard
 * Prevents authenticated users from viewing guest pages (e.g. login, signup),
 * redirecting them to the dashboard / home page while preserving query parameters.
 */

import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuthSession } from './useAuthSession';

export function PreventAuth({ children }) {
  const { isAuthenticated, loading } = useAuthSession();
  const [searchParams] = useSearchParams();

  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    const querySuffix = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return <Navigate to={`/${querySuffix}`} replace />;
  }

  return children;
}

export default PreventAuth;
