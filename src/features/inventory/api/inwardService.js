import { apiClient } from '../../../shared/api/apiClient';
import { INVENTORY_ENDPOINTS } from '../inventoryEndpoints';

/**
 * GET /inventory/inward-count
 * Fetches aggregate counts for inward entries (total, completed, pending, partial).
 *
 * @returns {Promise<Object>} Inward counts
 */
export async function getInwardCount() {
  const result = await apiClient.get(INVENTORY_ENDPOINTS.INWARD_COUNT);
  return result.data;
}

/**
 * GET /inventory/inward or GET /inventory/inward?status=...
 * Fetches inward list matching optional filter.
 *
 * @param {string} [param] - Query string suffix (e.g. "?status=pending")
 * @returns {Promise<Array>} List of inward entries
 */
export async function getInwardList(param = '') {
  const result = await apiClient.get(`${INVENTORY_ENDPOINTS.INWARD}${param}`);
  return result.data;
}

/**
 * GET /inventory/inward?id=${inwardId}
 * Fetches inward details for a specific inward entry.
 *
 * @param {string|number} inwardId
 * @returns {Promise<Object>} Inward entry details
 */
export async function getInwardDetails(inwardId) {
  const result = await apiClient.get(`${INVENTORY_ENDPOINTS.INWARD}?id=${inwardId}`);
  if (!result.ok) {
    const error = new Error('Could not fetch the inward details from the server');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * POST /inventory/inward
 * Creates a new inward entry.
 *
 * @param {Object} payload - { warehouse_id, supplier_id, usku_ids }
 * @returns {Promise<Object>} Created inward entry response with inward-id
 */
export async function createInward(payload) {
  const result = await apiClient.post(INVENTORY_ENDPOINTS.INWARD, payload);
  if (!result.ok) {
    const error = new Error('Could not create the inward');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * PUT /inventory/inward?id=${inwardId}&type=${type}
 * Submits inward counts (partial or completed).
 *
 * @param {string|number} inwardId
 * @param {'partial'|'completed'} type
 * @param {Object} payload - { usku_ids: { [usku_id]: { received, rejected } } }
 * @returns {Promise<Object>} Submission response
 */
export async function submitInwardEntry(inwardId, type, payload) {
  const result = await apiClient.put(
    `${INVENTORY_ENDPOINTS.INWARD}?id=${inwardId}&type=${type}`,
    payload
  );
  if (!result.ok) {
    const error = new Error('Could not upload the inward entry');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}
