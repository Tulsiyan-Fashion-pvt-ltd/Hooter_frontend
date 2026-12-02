import { apiClient } from '../../../shared/api/apiClient';
import { INVENTORY_ENDPOINTS } from '../inventoryEndpoints';

/**
 * GET /inventory/grn-count
 * Fetches aggregate counts for Goods Receipt Notes (total, approved, pendingQc, partial, rejected).
 *
 * @returns {Promise<Object>} GRN counts
 */
export async function getGrnCount() {
  const result = await apiClient.get(INVENTORY_ENDPOINTS.GRN_COUNT);
  return result.data;
}

/**
 * GET /inventory/grn or GET /inventory/grn?status=...
 * Fetches GRN list matching optional filter.
 *
 * @param {string} [apiParam] - Query string suffix (e.g. "?status=approved")
 * @returns {Promise<Array>} List of GRN records
 */
export async function getGrnList(apiParam = '') {
  const result = await apiClient.get(`${INVENTORY_ENDPOINTS.GRN}${apiParam}`);
  return result.data;
}
