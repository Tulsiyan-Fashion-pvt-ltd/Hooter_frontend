/**
 * Hooter Global App Providers
 * Aggregates all top-level context providers (Spinner, Toast, CSRF DI wiring).
 */

import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { SpinnerProvider } from './SpinnerProvider';
import { ToastProvider } from './ToastProvider';
import { csrfManager } from '../../shared/api/csrfManager';

function CsrfBridge({ children }) {
  const reduxCsrf = useSelector((state) => state.csrf?.csrf);

  useEffect(() => {
    csrfManager.configure({
      getToken: () => reduxCsrf,
      setToken: () => {},
    });

    if (reduxCsrf) {
      csrfManager.setToken(reduxCsrf);
    }
  }, [reduxCsrf]);

  return children;
}

export function AppProviders({ children }) {
  return (
    <CsrfBridge>
      <SpinnerProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </SpinnerProvider>
    </CsrfBridge>
  );
}

export default AppProviders;
