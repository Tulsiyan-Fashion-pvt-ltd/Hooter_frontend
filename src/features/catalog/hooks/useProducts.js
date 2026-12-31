import { useState, useEffect, useCallback } from 'react';
import {
  getProducts,
  getProductCounts,
  getUploadedCategories,
  deleteProduct,
} from '../api/productService';

/**
 * useProducts — Custom hook for managing catalog product listings,
 * status filtering, category filtering, pagination, and deletion.
 *
 * @param {Object} [options]
 * @param {string} [options.category="All"] - Selected category filter
 * @param {string} [options.status="All"] - Selected status filter ("All", "Pending", "Completed", etc.)
 * @param {number} [options.page=1] - Current page number
 * @param {number} [options.rowsPerPage=10] - Rows per page
 * @returns {Object} Product listing state and action handlers
 */
export default function useProducts({
  category = 'All',
  status = 'All',
  page = 1,
  rowsPerPage = 10,
} = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    pending: 0,
    completed: 0,
    total: 0,
    actionRequired: 0,
    qcError: 0,
    draft: 0,
  });
  const [paginationData, setPaginationData] = useState({
    totalItems: 0,
    totalPages: 1,
  });
  const [uploadedCategories, setUploadedCategories] = useState([]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      let statusParam = '';
      if (status === 'Pending') statusParam = 'pending';
      else if (status === 'Completed') statusParam = 'completed';
      else if (status !== 'All') statusParam = status.toLowerCase();

      const params = {
        category: category !== 'All' ? category : undefined,
        status: statusParam || undefined,
        rows: rowsPerPage,
        page,
      };

      const [data, catData, countData] = await Promise.all([
        getProducts(params),
        getUploadedCategories().catch((e) => {
          console.error('Failed to get uploaded categories:', e);
          return { categories: [] };
        }),
        getProductCounts().catch((e) => {
          console.error('Failed to get product counts:', e);
          return { count: {} };
        }),
      ]);

      setProducts(data.catalog_list || []);
      const pageInfo = data.pagitation || data.pagination || {};
      setPaginationData({
        totalItems: pageInfo.total_items || 0,
        totalPages: pageInfo.total_pages || 1,
      });
      setUploadedCategories(catData.categories || []);

      const count = countData.count || {};
      setStats({
        total: count.total || 0,
        pending: count.pending || 0,
        completed: count.completed || 0,
        actionRequired: count.action_required || count['action required'] || 0,
        qcError: count.qc_error || count['qc error'] || 0,
        draft: count.draft || 0,
      });
    } catch (err) {
      console.error('Product fetch error:', err);
      setError(err.message || 'An error occurred while fetching catalogs');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, status, page, rowsPerPage]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const deleteSingleProduct = useCallback(async (uskuId) => {
    await deleteProduct(uskuId);
    setProducts((prev) => prev.filter((p) => p.usku_id !== uskuId));
  }, []);

  const deleteBulkProducts = useCallback(async (uskuIds) => {
    for (const id of uskuIds) {
      try {
        await deleteProduct(id);
      } catch (e) {
        console.error(`Failed to delete product ${id}:`, e);
      }
    }
    setProducts((prev) => prev.filter((p) => !uskuIds.includes(p.usku_id)));
  }, []);

  return {
    products,
    loading,
    error,
    stats,
    paginationData,
    uploadedCategories,
    refetch: fetchProducts,
    deleteSingleProduct,
    deleteBulkProducts,
  };
}
