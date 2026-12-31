/**
 * Hooter Catalog Feature API Endpoints
 * Centralized endpoint path definitions and URL builders.
 */

export const CATALOG_ENDPOINTS = {
  PRODUCTS: '/catalog/products',
  PRODUCT_BY_ID: (uskuId) => `/catalog/products/${encodeURIComponent(uskuId)}`,
  PRODUCT_EXISTS: '/catalog/products/if-exists',
  PRODUCT_COUNTS: '/catalog/products/counts',
  UPLOADED_CATEGORIES: '/catalog/products/uploaded-categories',
  CREATE_SINGLE: (typeId) => `/catalog/products/single?type-id=${encodeURIComponent(typeId)}`,
  UPDATE_PRODUCT: (uskuId, typeId) =>
    `/catalog/products/${encodeURIComponent(uskuId)}?type-id=${encodeURIComponent(typeId)}`,

  TOP_CATEGORIES: '/catalog/categories/top',
  NEXT_CATEGORIES: (categoryId, vertical) =>
    `/catalog/categories/next/${encodeURIComponent(categoryId)}?vertical=${vertical}`,
  ATTRIBUTES: (typeId, vertical) =>
    vertical !== undefined && vertical !== null && vertical !== ''
      ? `/catalog/categories/attributes/${encodeURIComponent(typeId)}?vertical=${vertical}`
      : `/catalog/categories/attributes/${encodeURIComponent(typeId)}`,

  BULK_EXCEL_SHEET: (typeId, vertical) =>
    `/catalog/categories/bulk-excel-sheet/${encodeURIComponent(typeId)}?vertical=${vertical}`,
  BULK_UPLOAD: (typeId) => `/catalog/products/bulk?type-id=${encodeURIComponent(typeId)}`,
  ERROR_SHEET: (jobId) => `/catalog/products/error_sheet/${encodeURIComponent(jobId)}`,

  IMAGES: (uskuId) => `/catalog/images/${encodeURIComponent(uskuId)}`,
  IMAGES_BY_TYPE: (uskuId, imageType) =>
    imageType
      ? `/catalog/images/${encodeURIComponent(uskuId)}?image_type=${encodeURIComponent(imageType)}`
      : `/catalog/images/${encodeURIComponent(uskuId)}`,
};
