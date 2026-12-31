
import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Toast } from '../../shared/design-system/components/Toast';
import { toastContext as LegacyToastContext, ModernToastContext } from './toastContext';

export function ToastProvider({ children, defaultDuration = 3000 }) {
  const [toast, setToast] = useState({
    message: '',
    type: 'info',
    visible: false,
  });

  const timerRef = useRef(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = defaultDuration) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      setToast({
        message: String(message || ''),
        type: type || 'info',
        visible: true,
      });

      timerRef.current = setTimeout(() => {
        setToast((prev) => ({ ...prev, visible: false }));
        timerRef.current = null;
      }, duration);
    },
    [defaultDuration]
  );

  const contextValue = useMemo(
    () => ({
      showToast,
      hideToast,
      toast,
    }),
    [showToast, hideToast, toast]
  );

  return (
    <ModernToastContext.Provider value={contextValue}>
      <LegacyToastContext.Provider value={showToast}>
        {children}
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onClose={hideToast}
          position="bottom-right"
        />
      </LegacyToastContext.Provider>
    </ModernToastContext.Provider>
  );
}

export default ToastProvider;
