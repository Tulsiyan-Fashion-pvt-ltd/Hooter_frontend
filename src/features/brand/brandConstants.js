/**
 * Hooter Brand Feature Endpoints & Constants
 */

export const BRAND_ENDPOINTS = {
  CONNECT: '/brand/connect',
  CONNECT_BY_ID: (brandId) => `/brand/connect/${encodeURIComponent(brandId)}`,
  REGISTER: '/brand/register',
  PROFILE: '/brand/profile',
  PROFILE_IMAGE: '/brand/profile/image',
  NICHES: '/request-niches',
  USER_PROFILE: '/users/profile',
};

export const BRAND_STATUS = {
  CONNECTED: 'connected',
  NOT_CONNECTED: 'not connected',
  UNKNOWN: 'unknown',
};
