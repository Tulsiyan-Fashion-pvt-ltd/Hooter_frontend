/**
 * Hooter Shared API Infrastructure
 * Public exports for API client, configurations, CSRF management, and errors.
 */

export { apiClient, apiClientRequest, buildUrl } from './apiClient.js';
export { API_CONFIG } from './apiConfig.js';
export { csrfManager } from './csrfManager.js';
export {
  ApiError,
  NetworkError,
  AuthenticationError,
  CsrfError,
  ValidationError,
  extractErrorMessage,
  parseApiError,
  isCsrfErrorResponse,
} from './apiErrors.js';
