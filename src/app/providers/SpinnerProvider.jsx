/**
 * Hooter Spinner Provider
 * Manages global blocking spinner overlay.
 */

import React, { useState, useMemo } from 'react';
import { Spinner } from '../../shared/design-system/components/Spinner';
import { ModernSpinnerContext } from './spinnerContext';

export function SpinnerProvider({ children }) {
  const [showSpinner, setShowSpinner] = useState(false);

  const contextValue = useMemo(
    () => ({
      showSpinner,
      setShowSpinner,
      show: () => setShowSpinner(true),
      hide: () => setShowSpinner(false),
    }),
    [showSpinner]
  );

  return (
    <ModernSpinnerContext.Provider value={contextValue}>
      {showSpinner && <Spinner />}
      {children}
    </ModernSpinnerContext.Provider>
  );
}

export default SpinnerProvider;
