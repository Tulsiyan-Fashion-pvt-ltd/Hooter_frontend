import { useState, useCallback } from 'react';
import { INWARD_STORAGE_KEY } from './inventoryEndpoints';

/**
 * useInwardDraft — Custom hook managing inward entry drafts in localStorage.
 *
 * Preserves the exact storage schema and keys:
 *   localStorage.getItem("inwardEntry") -> { [inward_id]: { created_at, inward_status, uskus } }
 *
 * @returns {Object} Draft management methods
 */
export default function useInwardDraft() {
  const [storageKey] = useState(INWARD_STORAGE_KEY);

  const getAllDrafts = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn('Failed to parse inwardEntry drafts from localStorage:', e);
      return {};
    }
  }, [storageKey]);

  const getDraft = useCallback(
    (inwardId) => {
      const all = getAllDrafts();
      return all[inwardId] || null;
    },
    [getAllDrafts]
  );

  const saveDraft = useCallback(
    (inwardId, inwardStatus, uskusPayload) => {
      try {
        const storage = getAllDrafts();
        storage[inwardId] = {
          created_at: Date.now(),
          inward_status: inwardStatus,
          uskus: uskusPayload,
        };
        window.localStorage.setItem(storageKey, JSON.stringify(storage));
        return true;
      } catch (e) {
        console.error('Failed to save inward draft to localStorage:', e);
        return false;
      }
    },
    [getAllDrafts, storageKey]
  );

  const removeDraft = useCallback(
    (inwardId) => {
      try {
        const storage = getAllDrafts();
        if (storage[inwardId]) {
          delete storage[inwardId];
          window.localStorage.setItem(storageKey, JSON.stringify(storage));
        }
        return true;
      } catch (e) {
        console.error('Failed to remove inward draft from localStorage:', e);
        return false;
      }
    },
    [getAllDrafts, storageKey]
  );

  const getDraftCount = useCallback(() => {
    const drafts = getAllDrafts();
    return Object.keys(drafts).length;
  }, [getAllDrafts]);

  return {
    getAllDrafts,
    getDraft,
    saveDraft,
    removeDraft,
    getDraftCount,
  };
}
