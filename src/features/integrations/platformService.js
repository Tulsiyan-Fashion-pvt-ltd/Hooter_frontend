
import { apiClient } from "../../shared/api/apiClient";

/**
 * Helper to build optional header override if a manual token is supplied.
 */
function buildCustomHeaders(token) {
  return token ? { "X-CSRF-Token": token } : undefined;
}

/**
 * GET /platforms/integrations/
 * Fetches the list of integrated/connected platforms for the currently selected brand.
 *
 * @param {string} [token] - Optional CSRF token override
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const getIntegrations = async (token) => {
  const result = await apiClient.get("/platforms/integrations/", {
    headers: buildCustomHeaders(token),
  });

  return {
    status: result.status,
    ok: result.ok,
    data: result.data ?? null,
  };
};

/**
 * GET /platforms/flipkart/auth/authorize
 * Starts Flipkart OAuth authorization for the currently selected brand.
 *
 * @param {string} [token] - Optional CSRF token override
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const authorizeFlipkart = async (token) => {
  const result = await apiClient.get("/platforms/flipkart/auth/authorize", {
    headers: buildCustomHeaders(token),
  });

  return {
    status: result.status,
    ok: result.ok,
    data: result.data ?? {},
  };
};

/**
 * GET /platforms/flipkart/auth/callback?code=...&state=...
 * Handles Flipkart OAuth callback, validates state, exchanges authorization code for tokens,
 * and saves the account for the selected brand.
 *
 * @param {string} code
 * @param {string} state
 * @param {string} [token] - Optional CSRF token override
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const handleFlipkartCallback = async (code, state, token) => {
  const queryParams = new URLSearchParams({ code, state }).toString();
  const result = await apiClient.get(`/platforms/flipkart/auth/callback?${queryParams}`, {
    headers: buildCustomHeaders(token),
  });

  return {
    status: result.status,
    ok: result.ok,
    data: result.data ?? {},
  };
};

/**
 * POST /platforms/shopify/auth/install-store
 * Installs and authorizes Shopify store integration.
 *
 * @param {Object} params - Shopify authorization parameters (code, shop, state, hmac, etc.)
 * @returns {Promise<{ status: number, ok: boolean, data: any }>}
 */
export const installShopifyStore = async (params) => {
  const result = await apiClient.post("/platforms/shopify/auth/install-store", params);
  return {
    status: result.status,
    ok: result.ok,
    data: result.data ?? {},
  };
};
