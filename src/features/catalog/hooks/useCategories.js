import { useState, useEffect, useCallback } from 'react';
import {
  getTopCategories,
  getNextCategories,
  getAttributeFields,
} from '../api/categoryService';

/**
 * useCategories — Custom hook for browsing category hierarchy
 * and loading dynamic attribute schemas.
 *
 * @returns {Object} Category browsing methods and state
 */
export default function useCategories() {
  const [topCategories, setTopCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTopCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTopCategories();
      setTopCategories(data || []);
      return data;
    } catch (err) {
      console.error('Failed to load top categories:', err);
      setError(err.message || 'Failed to load categories');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSubCategories = useCallback(async (parentId) => {
    try {
      const data = await getNextCategories(parentId);
      return data || [];
    } catch (err) {
      console.error(`Failed to load subcategories for ${parentId}:`, err);
      throw err;
    }
  }, []);

  const fetchAttributes = useCallback(async (typeId, vertical) => {
    try {
      const data = await getAttributeFields(typeId, vertical);
      return data;
    } catch (err) {
      console.error(`Failed to load attributes for category ${typeId}:`, err);
      throw err;
    }
  }, []);

  useEffect(() => {
    fetchTopCategories();
  }, [fetchTopCategories]);

  return {
    topCategories,
    loading,
    error,
    fetchTopCategories,
    fetchSubCategories,
    fetchAttributes,
  };
}
