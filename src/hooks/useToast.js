import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * useToast — Reusable toast notification hook.
 *
 * Returns `[toast, showToast, hideToast]` so legacy `[toast, showToast]`
 * destructuring keeps working while supporting manual dismissal.
 *
 * @param {number} [duration=5000] - Auto-dismiss delay in ms.
 */
export default function useToast(duration = 5000) {
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false });
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      if (timerRef.current) clearTimeout(timerRef.current);

      const safeType = typeof type === 'string' && type ? type : 'info';
      setToast({ message: String(message || ''), type: safeType, visible: true });

      timerRef.current = setTimeout(() => {
        setToast((prev) => ({ ...prev, visible: false }));
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );

  return [toast, showToast, hideToast];
}
