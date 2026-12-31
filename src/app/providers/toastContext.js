
import { createContext, useContext } from 'react';

export const toastContext = createContext(() => {});

export const ModernToastContext = createContext({
  showToast: () => {},
  hideToast: () => {},
  toast: { message: '', type: 'info', visible: false },
});

/**
 * Modern hook to access toast controller.
 */
export function useToastMessage() {
  return useContext(ModernToastContext);
}

/**
 * Alias hook for useToastMessage.
 */
export const useToast = useToastMessage;

export default toastContext;
