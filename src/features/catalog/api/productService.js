/**
 * Hooter Product Management API Service
 * Handles listing, retrieval, creation, updates, and deletion of products.
 */

import { apiClient } from '../../../shared/api/apiClient';
import { CATALOG_ENDPOINTS } from '../catalogEndpoints';

/**
 * Checks whether catalog products exist for the authenticated brand.
 * @returns {Promise<{ catalog: "available" | "unavailable" }>}
 */
export const checkCatalogExists = async () => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.PRODUCT_EXISTS, { throwOnError: true });
  return res.data;
};

/**
 * Retrieves the categories that currently have uploaded products.
 * @returns {Promise<{ categories: Array<{ category: string, id: string }>, status: string }>}
 */
export const getUploadedCategories = async () => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.UPLOADED_CATEGORIES, { throwOnError: true });
  return res.data;
};

/**
 * Retrieves catalog count metrics (total, active, draft, etc.).
 * @returns {Promise<Object>}
 */
export const getProductCounts = async () => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.PRODUCT_COUNTS, { throwOnError: true });
  return res.data;
};

/**
 * Fetches filtered and paginated product listings.
 *
 * @param {Object} [params={}]
 * @param {string} [params.category]
 * @param {string} [params.status]
 * @param {number|string} [params.rows]
 * @param {number|string} [params.page]
 * @returns {Promise<{ count: Object, catalog_list: Array }>}
 */
export const getProducts = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.category) query.append('category', params.category);
  if (params.status) query.append('status', params.status);
  if (params.rows) query.append('rows', String(params.rows));
  if (params.page) query.append('page', String(params.page));

  const endpoint = query.toString()
    ? `${CATALOG_ENDPOINTS.PRODUCTS}?${query.toString()}`
    : CATALOG_ENDPOINTS.PRODUCTS;

  const res = await apiClient.get(endpoint, { throwOnError: true });
  const data = res.data || {};

  if (data.status === 'failed') {
    throw new Error(data.message || 'Failed to fetch catalog data');
  }

  return data;
};

/**
 * Retrieves product details by Universal SKU ID.
 * @param {string} uskuId
 * @returns {Promise<Object>}
 */
export const getProduct = async (uskuId) => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.PRODUCT_BY_ID(uskuId), { throwOnError: true });
  return res.data;
};

/**
 * Creates a single catalog product.
 *
 * @param {string} typeId
 * @param {Object} listingAttributes
 * @param {Object} categoryAttributes
 * @returns {Promise<Object>}
 */
export const createCatalog = async (typeId, listingAttributes, categoryAttributes) => {
  const res = await apiClient.post(
    CATALOG_ENDPOINTS.CREATE_SINGLE(typeId),
    {
      listing_attributes: listingAttributes,
      category_attributes: categoryAttributes,
    },
    { throwOnError: true }
  );
  return res.data;
};

/**
 * Updates a product's listing and category attributes.
 *
 * @param {string} uskuId
 * @param {string} typeId
 * @param {Object} payload
 * @returns {Promise<{ message: string, status: string }>}
 */
export const updateProduct = async (uskuId, typeId, payload) => {
  const res = await apiClient.patch(
    CATALOG_ENDPOINTS.UPDATE_PRODUCT(uskuId, typeId),
    payload,
    { throwOnError: true }
  );
  return res.data;
};

/**
 * Deletes a catalog product by its Universal SKU ID.
 * @param {string} uskuId
 * @returns {Promise<{ message: string, status: string }>}
 */
export const deleteProduct = async (uskuId) => {
  const res = await apiClient.delete(CATALOG_ENDPOINTS.PRODUCT_BY_ID(uskuId), {
    throwOnError: true,
  });
  return res.data;
};

export const productService = {
  checkCatalogExists,
  getUploadedCategories,
  getProductCounts,
  getProducts,
  getProduct,
  createCatalog,
  updateProduct,
  deleteProduct,
};

export default productService;
