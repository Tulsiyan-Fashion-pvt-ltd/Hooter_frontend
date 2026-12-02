/**
 * Inventory Feature API Endpoints and Storage Constants
 */

export const INVENTORY_ENDPOINTS = {
  STOCKS_OVERVIEW: '/inventory/stocks/overview',
  STOCKS: '/inventory/stocks',
  INWARD_COUNT: '/inventory/inward-count',
  INWARD: '/inventory/inward',
  GRN_COUNT: '/inventory/grn-count',
  GRN: '/inventory/grn',
  SUPPLIERS: '/inventory/suppliers',
  SUPPLIER: '/inventory/supplier',
  WAREHOUSES: '/inventory/warehouses',
  WAREHOUSE: '/inventory/warehouse',
  INVENTORY_ITEMS: '/inventory',
};

export const INWARD_STORAGE_KEY = 'inwardEntry';

export default INVENTORY_ENDPOINTS;
