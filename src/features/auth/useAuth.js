/**
 * Hooter useAuth Hook
 * High-level hook exposing auth state and common actions.
 */

import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  selectIsAuthenticated,
  selectCurrentUser,
  selectAuthLoading,
} from './authSelectors';
import { setSession, clearSession } from '../../store/slices/authSlice';
import { clearBrandConnection } from '../../store/slices/brandSlice';
import { authService } from './authService';
import { storage } from '../../shared/storage';

export function useAuth() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const loading = useSelector(selectAuthLoading);

  const loginUser = useCallback(
    async (credentials) => {
      const res = await authService.login(credentials);
      if (res.status === 200 && res.data) {
        dispatch(setSession(res.data));
      }
      return res;
    },
    [dispatch]
  );

  const logoutUser = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      storage.clearAuthSession();
      dispatch(clearBrandConnection());
      dispatch(clearSession());
    }
  }, [dispatch]);

  return {
    isAuthenticated,
    user,
    loading,
    login: loginUser,
    logout: logoutUser,
  };
}

export default useAuth;
