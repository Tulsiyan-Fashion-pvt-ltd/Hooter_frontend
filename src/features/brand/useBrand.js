/**
 * Hooter useBrand Hook
 * Provides convenient access to brand state and dispatch actions.
 */

import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  selectBrandConnection,
  selectAvailableBrands,
  selectCurrentBrand,
  selectBrandLoading,
  selectBrandError,
} from './brandSelectors';
import {
  setBrandConnection,
  setCurrentBrand,
  clearBrandConnection,
} from '../../store/slices/brandSlice';

export function useBrand() {
  const dispatch = useDispatch();

  const connection = useSelector(selectBrandConnection);
  const brands = useSelector(selectAvailableBrands);
  const currentBrand = useSelector(selectCurrentBrand);
  const loading = useSelector(selectBrandLoading);
  const error = useSelector(selectBrandError);

  const updateConnection = useCallback(
    (payload) => dispatch(setBrandConnection(payload)),
    [dispatch]
  );

  const selectBrand = useCallback(
    (brand) => dispatch(setCurrentBrand(brand)),
    [dispatch]
  );

  const resetBrand = useCallback(
    () => dispatch(clearBrandConnection()),
    [dispatch]
  );

  return {
    connection,
    brands,
    currentBrand,
    loading,
    error,
    updateConnection,
    selectBrand,
    resetBrand,
  };
}

export default useBrand;
