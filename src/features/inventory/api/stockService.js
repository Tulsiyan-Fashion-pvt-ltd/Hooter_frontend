import { apiClient } from '../../../shared/api/apiClient';
import { INVENTORY_ENDPOINTS } from '../inventoryEndpoints';

/**
 * GET /inventory/stocks/overview
 * Fetches the total, out of stock, sellable, low stock product counts
 * and stock value metrics for the brand.
 *
 * @param {string} [token] - Optional CSRF token override
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export async function getInventoryStocksOverview(token) {
  const headers = {};
  if (token) {
    headers['X-CSRF-Token'] = token;
  }

  const result = await apiClient.get(INVENTORY_ENDPOINTS.STOCKS_OVERVIEW, {
    headers,
  });

  return {
    status: result.status,
    ok: result.ok,
    data: result.data,
  };
}

/**
 * GET /inventory/stocks
 * Fetches total inventory including usku_id and stock.
 * Inventory can be filtered by in-stock, out-of-stock, or low-stock.
 *
 * @param {Object} [params]
 * @param {'in-stock'|'out-of-stock'|'low-stock'|'sellable'|'oos'|'low'} [params.filter]
 * @param {number} [params.records=10]
 * @param {number} [params.page=1]
 * @param {string} [params.type_id]
 * @param {string} [params.warehouse_id]
 * @param {string} [token] - Optional CSRF token override
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export async function getInventoryStocks(
  { filter, records = 10, page = 1, type_id, warehouse_id } = {},
  token
) {
  const headers = {};
  if (token) {
    headers['X-CSRF-Token'] = token;
  }

  const queryParams = new URLSearchParams();

  if (filter) {
    const f = filter.toLowerCase().trim();
    if (f === 'sellable' || f === 'in-stock' || f === 'in_stock') {
      queryParams.append('filter', 'in-stock');
    } else if (f === 'oos' || f === 'out-of-stock' || f === 'out_of_stock') {
      queryParams.append('filter', 'out-of-stock');
    } else if (f === 'low' || f === 'low-stock' || f === 'low_stock') {
      queryParams.append('filter', 'low-stock');
    }
  }

  if (records) {
    const clamped = Math.min(50, Math.max(10, Number(records) || 10));
    queryParams.append('records', String(clamped));
  }

  if (page) {
    const clampedPage = Math.max(1, Number(page) || 1);
    queryParams.append('page', String(clampedPage));
  }

  if (type_id) {
    queryParams.append('type_id', type_id);
  }

  if (warehouse_id) {
    queryParams.append('warehouse_id', warehouse_id);
  }

  const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : '';
  const result = await apiClient.get(`${INVENTORY_ENDPOINTS.STOCKS}${queryStr}`, {
    headers,
  });

  return {
    status: result.status,
    ok: result.ok,
    data: result.data,
  };
}
