/**
 * Hooter CSRF Manager
 * Manages CSRF token lifecycle, caching, deduplicated refresh requests,
 * and dependency injection without circular dependencies.
 *
 * Rules:
 * - Must NOT import Redux store.
 * - Must NOT import apiClient.js.
 * - Pure standalone module with explicit DI for external state synchronization.
 */

import { API_CONFIG } from './apiConfig.js';
import { CsrfError } from './apiErrors.js';

class CsrfManager {
  constructor() {
    this._token = null;
    this._refreshPromise = null;
    this._isRefreshing = false;
    this._externalGetToken = null;
    this._externalSetToken = null;
  }

  /**
   * Dependency Injection configuration for external state managers (e.g. Redux).
   * @param {Object} options
   * @param {() => string|null} [options.getToken] - Function to read CSRF token from Redux/state
   * @param {(token: string|null) => void} [options.setToken] - Function to notify Redux of updated token
   */
  configure({ getToken, setToken } = {}) {
    if (typeof getToken === 'function') {
      this._externalGetToken = getToken;
    }
    if (typeof setToken === 'function') {
      this._externalSetToken = setToken;
    }
  }

  /**
   * Synchronously retrieves the current CSRF token from cache or external provider.
   * @returns {string|null}
   */
  getToken() {
    if (this._token) {
      return this._token;
    }
    if (this._externalGetToken) {
      const ext = this._externalGetToken();
      if (ext) {
        this._token = ext;
        return ext;
      }
    }
    return null;
  }

  /**
   * Sets the CSRF token in memory and notifies external subscriber.
   * @param {string|null} token
   */
  setToken(token) {
    this._token = token || null;
    if (this._externalSetToken) {
      try {
        this._externalSetToken(this._token);
      } catch (err) {
        console.warn('[csrfManager] External setToken subscriber error:', err);
      }
    }
  }

  /**
   * Clears the cached CSRF token.
   */
  clearToken() {
    this.setToken(null);
  }

  /**
   * Refreshes the CSRF token from the backend endpoint `/security/csrf`.
   * Automatically deduplicates concurrent refresh calls and avoids recursion.
   *
   * @returns {Promise<string>} The refreshed CSRF token.
   */
  async refreshToken() {
    if (this._refreshPromise) {
      return this._refreshPromise;
    }

    if (this._isRefreshing) {
      throw new CsrfError('Recursive CSRF token refresh detected');
    }

    this._isRefreshing = true;

    this._refreshPromise = (async () => {
      try {
        const url = `${API_CONFIG.BASE_URL}/security/csrf`;
        const response = await fetch(url, {
          method: 'GET',
          credentials: API_CONFIG.DEFAULT_CREDENTIALS,
          headers: {
            ...API_CONFIG.DEFAULT_HEADERS,
          },
        });

        if (!response.ok) {
          throw new CsrfError(`Failed to fetch CSRF token: HTTP ${response.status}`, {
            status: response.status,
            statusText: response.statusText,
          });
        }

        const data = await response.json().catch(() => ({}));
        const newToken = data?.csrf_token;

        if (!newToken) {
          throw new CsrfError('Server did not return a valid csrf_token property', {
            data,
            status: response.status,
          });
        }

        this.setToken(newToken);
        return newToken;
      } finally {
        this._isRefreshing = false;
        this._refreshPromise = null;
      }
    })();

    return this._refreshPromise;
  }

  /**
   * Ensures a valid CSRF token is available, fetching one if not currently cached.
   * @returns {Promise<string>}
   */
  async ensureToken() {
    const current = this.getToken();
    if (current) {
      return current;
    }
    return this.refreshToken();
  }
}

export const csrfManager = new CsrfManager();
export default csrfManager;
