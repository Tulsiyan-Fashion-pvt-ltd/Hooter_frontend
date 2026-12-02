/**
 * Hooter Shared API Configuration
 * Centralized settings for API endpoints, timeouts, and default request options.
 */

export const API_CONFIG = {
  BASE_URL: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_BASEAPI) || '',
  TIMEOUT_MS: 30000,
  DEFAULT_CREDENTIALS: 'include',
  DEFAULT_HEADERS: {
    Accept: 'application/json',
  },
};

export default API_CONFIG;
