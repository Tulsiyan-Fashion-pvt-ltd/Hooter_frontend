/**
 * Hooter Shared API Client
 * Centralized fetch wrapper handling authentication credentials, CSRF auto-attachment,
 * FormData uploads, response type parsing, automatic retry on expired CSRF, and error normalization.
 */

import { API_CONFIG } from './apiConfig.js';
import { csrfManager } from './csrfManager.js';
import { NetworkError, parseApiError, isCsrfErrorResponse } from './apiErrors.js';

/**
 * Helper to build headers object or Headers instance preserving existing headers
 * and updating the X-CSRF-Token.
 *
 * @param {Headers|Array|Object} headers
 * @param {string} refreshedToken
 * @returns {Headers|Array|Object}
 */
export function buildHeadersWithCsrf(headers, refreshedToken) {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) {
    const newHeaders = new Headers(headers);
    newHeaders.set('X-CSRF-Token', refreshedToken);
    return newHeaders;
  }
  if (Array.isArray(headers)) {
    const filtered = headers.filter(([k]) => k.toLowerCase() !== 'x-csrf-token');
    return [...filtered, ['X-CSRF-Token', refreshedToken]];
  }
  return {
    ...headers,
    'X-CSRF-Token': refreshedToken,
  };
}

/**
 * Normalizes endpoint URL into full API URL.
 * @param {string} endpoint
 * @returns {string}
 */
export function buildUrl(endpoint) {
  if (!endpoint) return API_CONFIG.BASE_URL;
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_CONFIG.BASE_URL}${cleanEndpoint}`;
}

/**
 * Checks whether the HTTP method is a state-mutating method that requires CSRF protection.
 * @param {string} method
 * @returns {boolean}
 */
export function isMutatingMethod(method = 'GET') {
  const m = method.toUpperCase();
  return m === 'POST' || m === 'PUT' || m === 'PATCH' || m === 'DELETE';
}

/**
 * Primary API request dispatcher.
 *
 * @param {string} endpoint - API path or full URL.
 * @param {Object} [options={}] - Fetch configuration options.
 * @param {string} [options.method='GET'] - HTTP method.
 * @param {*} [options.body] - Request payload (object, string, FormData, Blob, etc.).
 * @param {Object} [options.headers] - Additional request headers.
 * @param {string} [options.credentials='include'] - Credentials mode.
 * @param {string} [options.responseType] - Expected response type: 'json' | 'blob' | 'text' | 'auto'.
 * @param {boolean} [options.throwOnError=false] - If true, throws ApiError when !response.ok.
 * @param {boolean} [options.skipCsrf=false] - If true, bypasses automatic CSRF token injection.
 * @param {number} [options._retryCount=0] - Internal retry counter for CSRF refresh.
 *
 * @returns {Promise<{ status: number, ok: boolean, data: any, headers: Headers }>}
 */
export async function apiClientRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    credentials = API_CONFIG.DEFAULT_CREDENTIALS,
    responseType = 'auto',
    throwOnError = false,
    skipCsrf = false,
    _retryCount = 0,
    ...restOptions
  } = options;

  const url = buildUrl(endpoint);
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }

  if (!skipCsrf && !requestHeaders.has('X-CSRF-Token')) {
    const token = csrfManager.getToken();
    if (token) {
      requestHeaders.set('X-CSRF-Token', token);
    }
  }

  let serializedBody = body;
  if (body !== undefined && body !== null) {
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      serializedBody = body;
    } else if (
      (typeof Blob !== 'undefined' && body instanceof Blob) ||
      (typeof ArrayBuffer !== 'undefined' && body instanceof ArrayBuffer) ||
      typeof body === 'string'
    ) {
      serializedBody = body;
    } else if (typeof body === 'object') {
      if (!requestHeaders.has('Content-Type')) {
        requestHeaders.set('Content-Type', 'application/json');
      }
      serializedBody = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      credentials,
      body: serializedBody,
      ...restOptions,
    });
  } catch (err) {
    throw new NetworkError(err.message || 'Network request failed', { url, method });
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';

  if (response.status === 204) {
    data = null;
  } else if (responseType === 'blob') {
    data = await response.blob();
  } else if (responseType === 'text') {
    data = await response.text();
  } else if (
    contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') ||
    contentType.includes('application/octet-stream')
  ) {
    data = await response.blob();
  } else if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text();
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  const isMutating = isMutatingMethod(method);
  const isCsrfFailure = isMutating && isCsrfErrorResponse(response, data);

  if (
    isCsrfFailure &&
    !skipCsrf &&
    !url.includes('/security/csrf') &&
    _retryCount === 0
  ) {
    try {
      const refreshedToken = await csrfManager.refreshToken();
      if (refreshedToken) {
        return apiClientRequest(endpoint, {
          ...options,
          headers: buildHeadersWithCsrf(headers, refreshedToken),
          _retryCount: _retryCount + 1,
        });
      }
    } catch (csrfErr) {
      console.warn('[apiClient] Automatic CSRF refresh retry failed:', csrfErr);
    }
  }

  if (throwOnError && !response.ok) {
    throw parseApiError(response, data, { url, method });
  }

  return {
    status: response.status,
    ok: response.ok,
    data,
    headers: response.headers,
  };
}

/**
 * Main apiClient object interface with convenience verbs.
 */
export const apiClient = {
  request: apiClientRequest,

  /**
   * Performs request and unwrap data directly, throwing ApiError on HTTP failures.
   */
  async unwrap(endpoint, options = {}) {
    const result = await apiClientRequest(endpoint, { ...options, throwOnError: true });
    return result.data;
  },

  get(endpoint, options = {}) {
    return apiClientRequest(endpoint, { ...options, method: 'GET' });
  },

  post(endpoint, body, options = {}) {
    return apiClientRequest(endpoint, { ...options, method: 'POST', body });
  },

  put(endpoint, body, options = {}) {
    return apiClientRequest(endpoint, { ...options, method: 'PUT', body });
  },

  patch(endpoint, body, options = {}) {
    return apiClientRequest(endpoint, { ...options, method: 'PATCH', body });
  },

  delete(endpoint, options = {}) {
    return apiClientRequest(endpoint, { ...options, method: 'DELETE' });
  },
};

export default apiClient;
