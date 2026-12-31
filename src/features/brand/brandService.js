/**
 * Hooter Brand API Service
 * Centralized brand operations using the Phase 2 apiClient.
 * Pure service layer with zero direct Redux store imports.
 */

import { apiClient } from '../../shared/api/apiClient';
import { BRAND_ENDPOINTS } from './brandConstants';

/**
 * GET /brand/connect
 * Connects the active brand to the current user session.
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const connectBrand = async () => {
  return apiClient.get(BRAND_ENDPOINTS.CONNECT);
};

/**
 * GET /brand/connect/{brand_id}
 * Connects a specific brand to the currently authenticated user session.
 * @param {string} brandId
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const connectBrandById = async (brandId) => {
  return apiClient.get(BRAND_ENDPOINTS.CONNECT_BY_ID(brandId));
};

/**
 * POST /brand/register
 * Registers a new brand along with its POC details.
 * @param {Object} brandData
 * @param {Object} pocData
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const registerBrand = async (brandData, pocData) => {
  return apiClient.post(BRAND_ENDPOINTS.REGISTER, {
    brand: brandData,
    poc: pocData,
  });
};

/**
 * GET /request-niches
 * Fetches available brand registration niches.
 * @returns {Promise<any>}
 */
export const getNiches = async () => {
  const res = await apiClient.get(BRAND_ENDPOINTS.NICHES, { throwOnError: true });
  return res.data;
};

/**
 * GET /users/profile
 * Retrieves user profile information for brand onboarding autofill.
 * @returns {Promise<any>}
 */
export const getUserProfile = async () => {
  const res = await apiClient.get(BRAND_ENDPOINTS.USER_PROFILE, { throwOnError: true });
  return res.data;
};

/**
 * GET /brand/profile
 * Fetches the currently connected brand's profile details and logo URL.
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const getBrandProfile = async () => {
  return apiClient.get(BRAND_ENDPOINTS.PROFILE);
};

/**
 * PUT /brand/profile/image
 * Uploads a new logo image for the connected brand.
 * @param {File} file
 * @param {string} [csrfToken]
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const uploadBrandImage = async (file, csrfToken) => {
  const headers = {
    'Content-Type': 'application/octet-stream',
    'X-Filename': file.name,
  };
  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  return apiClient.request(BRAND_ENDPOINTS.PROFILE_IMAGE, {
    method: 'PUT',
    headers,
    body: file,
  });
};

export const brandService = {
  connectBrand,
  connectBrandById,
  registerBrand,
  getNiches,
  getUserProfile,
  getBrandProfile,
  uploadBrandImage,
};

export default brandService;
