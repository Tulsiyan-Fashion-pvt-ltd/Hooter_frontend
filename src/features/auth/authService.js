/**
 * Hooter Authentication API Service
 * Centralizes user authentication operations using the Phase 2 apiClient.
 * Free of direct Redux store imports.
 */

import { apiClient } from '../../shared/api/apiClient';
import { AUTH_ENDPOINTS } from './authConstants';

/**
 * POST /users/login
 * Submits user credentials and receives session/brand details.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const login = async ({ email, password }) => {
  return apiClient.post(AUTH_ENDPOINTS.LOGIN, {
    email: email.trim(),
    password,
  });
};

/**
 * POST /users/signup
 * Registers a new user account.
 * @param {{ name: string, email: string, number: string, designation: string, password: string }} userData
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const signup = async ({ name, email, number, designation, password }) => {
  return apiClient.post(AUTH_ENDPOINTS.SIGNUP, {
    name: name.trim(),
    email: email.trim(),
    number: number.trim(),
    designation: designation.trim(),
    password,
  });
};

/**
 * POST /users/logout
 * Terminates user session on the backend.
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const logout = async () => {
  return apiClient.post(AUTH_ENDPOINTS.LOGOUT);
};

/**
 * GET /users/session
 * Validates whether the current browser cookie holds an active valid session.
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const checkSession = async () => {
  return apiClient.get(AUTH_ENDPOINTS.SESSION);
};

/**
 * GET /users/profile
 * Retrieves authenticated user's profile metadata.
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const getUserProfile = async () => {
  return apiClient.get(AUTH_ENDPOINTS.PROFILE);
};

export const authService = {
  login,
  signup,
  logout,
  checkSession,
  getUserProfile,
};

export default authService;
