/**
 * Hooter Brand Selectors
 * Memoized / standard selectors for accessing brand state from Redux.
 */

export const selectBrandState = (state) => state.brand;
export const selectBrandConnection = (state) => state.brand?.connection || 'unknown';
export const selectAvailableBrands = (state) => state.brand?.brands || null;
export const selectCurrentBrand = (state) => state.brand?.currentBrand || null;
export const selectBrandLoading = (state) => Boolean(state.brand?.loading);
export const selectBrandError = (state) => state.brand?.error || null;
