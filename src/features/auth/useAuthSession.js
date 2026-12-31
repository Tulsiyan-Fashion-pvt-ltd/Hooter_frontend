/**
 * Hooter useAuthSession Hook
 * Validates session on boot or when auth loading is true, dispatching to Redux authSlice.
 */

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setSession, clearSession } from '../../store/slices/authSlice';
import { checkSession } from './authService';
import {
  selectIsAuthenticated,
  selectCurrentUser,
  selectAuthLoading,
} from './authSelectors';

export function useAuthSession() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectAuthLoading);
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    let isMounted = true;

    async function validateSession() {
      try {
        const res = await checkSession();
        if (res.status === 200) {
          if (isMounted) {
            dispatch(setSession(res.data || {}));
          }
        } else {
          if (isMounted) {
            dispatch(clearSession());
          }
        }
      } catch (err) {
        console.error('Session validation error:', err);
        if (isMounted) {
          dispatch(clearSession());
        }
      }
    }

    if (loading) {
      validateSession();
    }

    return () => {
      isMounted = false;
    };
  }, [dispatch, loading]);

  return { isAuthenticated, loading, user };
}

export default useAuthSession;
