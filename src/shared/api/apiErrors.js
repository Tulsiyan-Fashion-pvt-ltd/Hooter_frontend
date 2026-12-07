/**
 * Hooter Shared API Errors
 * Standardized error classes and parsing helpers for API responses.
 */

export class ApiError extends Error {
  constructor(message, { status, statusText, data, url, method } = {}) {
    super(message || (status ? `HTTP ${status}: ${statusText || 'Error'}` : 'API Request Failed'));
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.data = data;
    this.url = url;
    this.method = method;
  }
}

export class NetworkError extends ApiError {
  constructor(message, options = {}) {
    super(message || 'Network failure or server unreachable', options);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends ApiError {
  constructor(message, options = {}) {
    super(message || 'Authentication required or session expired', {
      ...options,
      status: options.status || 401,
    });
    this.name = 'AuthenticationError';
  }
}

export class CsrfError extends ApiError {
  constructor(message, options = {}) {
    super(message || 'CSRF token validation failed', {
      ...options,
      status: options.status || 403,
    });
    this.name = 'CsrfError';
  }
}

export class ValidationError extends ApiError {
  constructor(message, options = {}) {
    super(message || 'Validation failed for request data', {
      ...options,
      status: options.status || 422,
    });
    this.name = 'ValidationError';
  }
}

/**
 * Extracts a human-readable message from response payload or HTTP status.
 * Preserves legacy backend keys: message, msg, error, error_description.
 */
export function extractErrorMessage(data, fallbackStatusText = '') {
  if (!data) return fallbackStatusText || 'Unknown error occurred';
  if (typeof data === 'string') return data;
  return (
    data.message ||
    data.msg ||
    data.error_description ||
    data.error ||
    fallbackStatusText ||
    'An unexpected error occurred'
  );
}

/**
 * Determines whether an HTTP response represents a genuine CSRF validation failure.
 *
 * Requirements:
 * - Only HTTP 403 Forbidden can represent a CSRF validation failure.
 * - Confirms that the response explicitly identifies a CSRF failure (via headers,
 *   statusText, error code, detail, or message text) rather than an ordinary
 *   authorization / permission rejection (e.g. "Permission denied", "Brand not connected").
 *
 * @param {Response} response - Fetch response object
 * @param {any} data - Parsed response payload
 * @returns {boolean} True if the response is verified as a CSRF validation failure
 */
export function isCsrfErrorResponse(response, data) {
  if (!response || response.status !== 403) {
    return false;
  }

  if (response.headers?.get) {
    const csrfHeader = response.headers.get('x-csrf-error') || response.headers.get('x-csrf-status');
    if (typeof csrfHeader === 'string' && csrfHeader.toLowerCase().includes('csrf')) {
      return true;
    }
  }

  if (typeof response.statusText === 'string' && response.statusText.toLowerCase().includes('csrf')) {
    return true;
  }

  if (typeof data === 'string') {
    return data.toLowerCase().includes('csrf');
  }

  if (data && typeof data === 'object') {
    const stringProps = [
      data.message,
      data.msg,
      data.error,
      data.error_description,
      data.detail,
      data.code,
      data.type,
      data.title,
    ];

    for (const val of stringProps) {
      if (typeof val === 'string' && val.toLowerCase().includes('csrf')) {
        return true;
      }
    }

    if (Array.isArray(data.detail)) {
      for (const item of data.detail) {
        if (typeof item === 'string' && item.toLowerCase().includes('csrf')) {
          return true;
        }
        if (item && typeof item === 'object') {
          if (typeof item.msg === 'string' && item.msg.toLowerCase().includes('csrf')) return true;
          if (typeof item.message === 'string' && item.message.toLowerCase().includes('csrf')) return true;
        }
      }
    }
  }

  return false;
}

/**
 * Parses a failed Fetch Response and raw data into the appropriate ApiError subclass.
 */
export function parseApiError(response, data, { url = '', method = 'GET' } = {}) {
  const status = response?.status;
  const statusText = response?.statusText;
  const message = extractErrorMessage(data, statusText);

  const context = { status, statusText, data, url, method };

  if (status === 401) {
    return new AuthenticationError(message, context);
  }
  if (status === 403 && isCsrfErrorResponse(response, data)) {
    return new CsrfError(message, context);
  }
  if (status === 400 || status === 422) {
    return new ValidationError(message, context);
  }
  return new ApiError(message, context);
}
