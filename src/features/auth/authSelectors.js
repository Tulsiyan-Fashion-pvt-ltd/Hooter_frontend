/**
 * Hooter Authentication Selectors
 */

export const selectAuthState = (state) => state.auth;
export const selectIsAuthenticated = (state) => Boolean(state.auth?.isAuthenticated);
export const selectCurrentUser = (state) => state.auth?.user || null;
export const selectAuthLoading = (state) => Boolean(state.auth?.loading);
