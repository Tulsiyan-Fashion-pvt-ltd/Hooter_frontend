/**
 * Hooter Category & Taxonomy API Service
 * Handles top-level categories, child categories, and attribute schemas.
 */

import { apiClient } from '../../../shared/api/apiClient';
import { CATALOG_ENDPOINTS } from '../catalogEndpoints';

let topCategoriesCache = null;
let topCategoriesPromise = null;

/**
 * Fetches the top-level taxonomy categories used to start category selection.
 * Caches in memory to avoid duplicate network roundtrips.
 *
 * @returns {Promise<{level0: Array}>} Top-level category options.
 */
export const getTopCategories = async () => {
  if (topCategoriesCache) return topCategoriesCache;
  if (topCategoriesPromise) return topCategoriesPromise;

  topCategoriesPromise = (async () => {
    const res = await apiClient.get(CATALOG_ENDPOINTS.TOP_CATEGORIES, { throwOnError: true });
    topCategoriesCache = res.data;
    return res.data;
  })();

  return topCategoriesPromise;
};

/**
 * Clears the category cache if taxonomy is refreshed.
 */
export const clearTopCategoriesCache = () => {
  topCategoriesCache = null;
  topCategoriesPromise = null;
};

/**
 * Fetches the child categories for the selected taxonomy category.
 *
 * @param {string} categoryId - Taxonomy category ID.
 * @param {number} vertical - Vertical index returned by getTopCategories.
 * @returns {Promise<{next: Array}>} Child category options.
 */
export const getNextCategories = async (categoryId, vertical) => {
  const res = await apiClient.get(
    CATALOG_ENDPOINTS.NEXT_CATEGORIES(categoryId, vertical),
    { throwOnError: true }
  );
  return res.data;
};

/**
 * Fetches the schema fields required to create/edit a product for the selected category.
 *
 * @param {string} typeId - Taxonomy category ID.
 * @param {number} [vertical] - Root vertical index for the selected category.
 * @returns {Promise<Object>} Listing, category, and image attributes.
 */
export const getAttributeFields = async (typeId, vertical) => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.ATTRIBUTES(typeId, vertical));
  const data = res.data || {};

  if (!res.ok || data?.status === 'failed') {
    throw new Error(data?.message || `HTTP ${res.status}: Failed to get category attributes`);
  }

  return data;
};

export const categoryService = {
  getTopCategories,
  clearTopCategoriesCache,
  getNextCategories,
  getAttributeFields,
};

export default categoryService;
