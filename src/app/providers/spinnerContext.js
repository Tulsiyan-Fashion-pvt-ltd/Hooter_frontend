import { createContext, useContext } from 'react';

export const ModernSpinnerContext = createContext({
  showSpinner: false,
  setShowSpinner: () => {},
  show: () => {},
  hide: () => {},
});

export function useSpinner() {
  return useContext(ModernSpinnerContext);
}
