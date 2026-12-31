
import { apiClient } from "../../shared/api/apiClient";

/**
 * GET /dashboard/marketplace-performance
 */
export const getMarketplacePerformance = async (options = {}) => {
  return apiClient.get("/dashboard/marketplace-performance", options);
};

/**
 * GET /orders/recent
 */
export const getRecentOrders = async (options = {}) => {
  return apiClient.get("/orders/recent", options);
};

/**
 * GET /inventory/alerts
 */
export const getInventoryAlerts = async (options = {}) => {
  return apiClient.get("/inventory/alerts", options);
};

/**
 * GET /products/top
 */
export const getTopProducts = async (options = {}) => {
  return apiClient.get("/products/top", options);
};

/**
 * GET /activity/recent
 */
export const getRecentActivity = async (options = {}) => {
  return apiClient.get("/activity/recent", options);
};
