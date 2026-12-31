import { apiClient } from '../../../shared/api/apiClient';
import { INVENTORY_ENDPOINTS } from '../inventoryEndpoints';

/**
 * GET /inventory/suppliers
 * Fetches list of all suppliers.
 *
 * @returns {Promise<Array>} Suppliers list
 */
export async function getSuppliers() {
  const result = await apiClient.get(INVENTORY_ENDPOINTS.SUPPLIERS);
  return result.data;
}

/**
 * GET /inventory/suppliers?supplier-id=${supplierId}
 * Fetches single supplier details.
 *
 * @param {string|number} supplierId
 * @returns {Promise<Object>} Supplier details
 */
export async function getSupplierById(supplierId) {
  const result = await apiClient.get(
    `${INVENTORY_ENDPOINTS.SUPPLIERS}?supplier-id=${supplierId}`
  );
  if (!result.ok) {
    const error = new Error('Could not fetch supplier details');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * POST /inventory/supplier
 * Creates a new supplier.
 *
 * @param {Object} payload - Supplier details
 * @returns {Promise<Object>} Created supplier response
 */
export async function createSupplier(payload) {
  const result = await apiClient.post(INVENTORY_ENDPOINTS.SUPPLIER, payload);
  if (!result.ok) {
    const error = new Error(result.data?.msg || 'Could not add the supplier');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * GET /inventory/warehouses
 * Fetches list of all warehouses.
 *
 * @returns {Promise<Array>} Warehouses list
 */
export async function getWarehouses() {
  const result = await apiClient.get(INVENTORY_ENDPOINTS.WAREHOUSES);
  return result.data;
}

/**
 * GET /inventory/warehouses?warehouse-id=${warehouseId}
 * Fetches single warehouse details.
 *
 * @param {string|number} warehouseId
 * @returns {Promise<Object>} Warehouse details
 */
export async function getWarehouseById(warehouseId) {
  const result = await apiClient.get(
    `${INVENTORY_ENDPOINTS.WAREHOUSES}?warehouse-id=${warehouseId}`
  );
  if (!result.ok) {
    const error = new Error('Could not fetch warehouse details');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * POST /inventory/warehouse
 * Creates a new warehouse.
 *
 * @param {Object} payload - Warehouse details
 * @returns {Promise<Object>} Created warehouse response
 */
export async function createWarehouse(payload) {
  const result = await apiClient.post(INVENTORY_ENDPOINTS.WAREHOUSE, payload);
  if (!result.ok) {
    const error = new Error(result.data?.msg || 'Could not add the warehouse');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}

/**
 * GET /inventory or GET /inventory?usku-id=${uskuId}
 * Fetches inventory items for inward selection.
 *
 * @param {string|number} [uskuId]
 * @returns {Promise<Array>} Inventory items list
 */
export async function getInventoryItems(uskuId) {
  const endpoint = uskuId
    ? `${INVENTORY_ENDPOINTS.INVENTORY_ITEMS}?usku-id=${uskuId}`
    : INVENTORY_ENDPOINTS.INVENTORY_ITEMS;
  const result = await apiClient.get(endpoint);
  if (!result.ok) {
    const error = new Error('Could not fetch inventory items');
    error.status = result.status;
    error.data = result.data;
    throw error;
  }
  return result.data;
}
