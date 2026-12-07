/**
 * Hooter Shared Storage Utility
 * Safe, scoped wrapper around browser localStorage to avoid unstructured key access,
 * handle private-mode exceptions gracefully, and prevent destructive localStorage.clear().
 */

export const STORAGE_KEYS = {
  SIDEBAR_COLLAPSED: 'sidebarCollapsed',
  INWARD_ENTRY: 'inwardEntry',
  BULK_CATALOG_TYPE: 'bulkCatalog_selectedProductType',
};

class SafeStorage {
  /**
   * Safely retrieve an item from localStorage.
   * @param {string} key
   * @param {*} [defaultValue=null]
   * @returns {*}
   */
  getItem(key, defaultValue = null) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return defaultValue;
      }
      const item = window.localStorage.getItem(key);
      if (item === null || item === undefined) {
        return defaultValue;
      }
      try {
        return JSON.parse(item);
      } catch {
        return item;
      }
    } catch (err) {
      console.warn(`[SafeStorage] Failed to read key "${key}":`, err);
      return defaultValue;
    }
  }

  /**
   * Safely store an item in localStorage.
   * @param {string} key
   * @param {*} value
   */
  setItem(key, value) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      window.localStorage.setItem(key, serialized);
    } catch (err) {
      console.warn(`[SafeStorage] Failed to set key "${key}":`, err);
    }
  }

  /**
   * Safely remove a single key from localStorage.
   * @param {string} key
   */
  removeItem(key) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(key);
    } catch (err) {
      console.warn(`[SafeStorage] Failed to remove key "${key}":`, err);
    }
  }

  /**
   * Selectively clear application authentication and session keys without
   * executing destructive localStorage.clear() that erases draft data or unrelated keys.
   */
  clearAuthSession() {
    try {
      this.removeItem(STORAGE_KEYS.SIDEBAR_COLLAPSED);
      this.removeItem(STORAGE_KEYS.BULK_CATALOG_TYPE);
    } catch (err) {
      console.warn('[SafeStorage] Failed during clearAuthSession:', err);
    }
  }
}

export const storage = new SafeStorage();
export default storage;
