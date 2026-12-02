/**
 * Hooter Bulk Catalog API Service
 * Handles bulk Excel template download, file upload, error sheets, and progress tracking.
 */

import { apiClient } from '../../../shared/api/apiClient';
import { CATALOG_ENDPOINTS } from '../catalogEndpoints';

/**
 * Downloads the blank Excel template (.xlsx) for bulk catalog creation.
 *
 * @param {string} typeId
 * @param {number|string} vertical
 * @returns {Promise<Blob>}
 */
export const getBulkExcelSheet = async (typeId, vertical) => {
  const res = await apiClient.get(
    CATALOG_ENDPOINTS.BULK_EXCEL_SHEET(typeId, vertical),
    { responseType: 'blob', throwOnError: true }
  );
  return res.data;
};

/**
 * Uploads a bulk catalog Excel spreadsheet.
 * Handles server response branching (HTTP 200 success, HTTP 400 error sheet,
 * and HTTP 422 partial failure with .xlsx blob).
 *
 * @param {string} typeId
 * @param {File} file
 * @returns {Promise<Object>}
 */
export const uploadBulkCatalog = async (typeId, file) => {
  const formData = new FormData();
  formData.append('sheet', file);

  const res = await apiClient.post(
    CATALOG_ENDPOINTS.BULK_UPLOAD(typeId),
    formData
  );

  const contentType = res.headers?.get('content-type') || '';

  if (res.status === 400) {
    return { status: 'error-sheet', data: res.data };
  }

  if (res.status === 422 && !contentType.includes('application/json')) {
    return { status: 'partial-failure', failedRowsBlob: res.data };
  }

  if (!res.ok) {
    const errorMsg = res.data?.msg || res.data?.message || `HTTP ${res.status}: Upload failed`;
    throw new Error(errorMsg);
  }

  return res.data;
};

/**
 * Downloads a validation error sheet from a given download URL.
 *
 * @param {string} downloadLink
 * @returns {Promise<Blob>}
 */
export const downloadErrorSheet = async (downloadLink) => {
  const res = await apiClient.get(downloadLink, {
    responseType: 'blob',
    throwOnError: true,
  });
  return res.data;
};

/**
 * Retrieves the error sheet for a completed bulk job ID.
 *
 * @param {string} jobId
 * @returns {Promise<Blob>}
 */
export const getErrorSheet = async (jobId) => {
  const res = await apiClient.get(CATALOG_ENDPOINTS.ERROR_SHEET(jobId), {
    responseType: 'blob',
    throwOnError: true,
  });
  return res.data;
};

export const bulkCatalogService = {
  getBulkExcelSheet,
  uploadBulkCatalog,
  downloadErrorSheet,
  getErrorSheet,
};

export default bulkCatalogService;
