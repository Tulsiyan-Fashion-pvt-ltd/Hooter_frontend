/**
 * Hooter Product Image API Service
 * Handles uploading, updating, retrieving, and deleting product images across variants.
 */

import { apiClient } from '../../../shared/api/apiClient';
import { CATALOG_ENDPOINTS } from '../catalogEndpoints';

/**
 * Uploads product images with their order metadata.
 *
 * @param {string} uskuId
 * @param {{ [imageType: string]: { image: File, order: number } }} imagesData
 * @returns {Promise<{ status: string, message: string, event_url?: string }>}
 */
export const uploadProductImages = async (uskuId, imagesData) => {
  const formData = new FormData();
  const meta = {};

  Object.entries(imagesData).forEach(([imageType, { image, order }]) => {
    formData.append(imageType, image);
    meta[imageType] = order;
  });

  formData.append('meta', JSON.stringify(meta));

  const res = await apiClient.post(
    CATALOG_ENDPOINTS.IMAGES(uskuId),
    formData,
    { throwOnError: true }
  );
  return res.data;
};

/**
 * Updates existing product images or variants.
 *
 * @param {string} uskuId
 * @param {{ [imageType: string]: { image?: File, order?: number } | File }} imagesData
 * @returns {Promise<Object>}
 */
export const updateProductImages = async (uskuId, imagesData) => {
  const formData = new FormData();
  const meta = {};

  Object.entries(imagesData).forEach(([imageType, item]) => {
    const file = item?.image || item;
    const order = item?.order;
    if (file instanceof Blob || file instanceof File) {
      formData.append(imageType, file);
      if (order !== undefined) {
        meta[imageType] = order;
      }
    }
  });

  if (Object.keys(meta).length > 0) {
    formData.append('meta', JSON.stringify(meta));
  }

  const res = await apiClient.put(
    CATALOG_ENDPOINTS.IMAGES(uskuId),
    formData,
    { throwOnError: true }
  );
  return res.data;
};

/**
 * Retrieves image URLs and ordering for a given product.
 *
 * @param {string} uskuId
 * @param {string|null} [imageType=null]
 * @returns {Promise<Object>}
 */
export const getProductImages = async (uskuId, imageType = null) => {
  const endpoint = CATALOG_ENDPOINTS.IMAGES_BY_TYPE(uskuId, imageType);
  const res = await apiClient.get(endpoint, { throwOnError: true });
  return res.data;
};

/**
 * Deletes product images (a specific type or all).
 *
 * @param {string} uskuId
 * @param {string|null} [imageType=null]
 * @returns {Promise<{ message: string, status: string }>}
 */
export const deleteProductImages = async (uskuId, imageType = null) => {
  const endpoint = CATALOG_ENDPOINTS.IMAGES_BY_TYPE(uskuId, imageType);
  const res = await apiClient.delete(endpoint, { throwOnError: true });
  return res.data;
};

export const imageService = {
  uploadProductImages,
  updateProductImages,
  getProductImages,
  deleteProductImages,
};

export default imageService;
