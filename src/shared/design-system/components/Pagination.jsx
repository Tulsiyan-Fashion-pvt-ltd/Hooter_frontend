import React, { useId } from 'react';
import styles from '../styles/Pagination.module.css';

/**
 * Enterprise Design System Pagination Primitive
 *
 * @param {Object} props
 * @param {number} props.currentPage
 * @param {number} props.totalCount
 * @param {number} props.pageSize
 * @param {Function} props.onPageChange
 * @param {Function} [props.onPageSizeChange]
 * @param {Array<number>} [props.pageSizeOptions=[10, 20, 50, 100]]
 * @param {boolean} [props.showTotal=true]
 * @param {boolean} [props.showPageSizeSelector=true]
 * @param {number} [props.siblingCount=1]
 * @param {string} [props.className='']
 */
export default function Pagination({
  currentPage = 1,
  totalCount = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  showTotal = true,
  showPageSizeSelector = true,
  siblingCount = 1,
  className = '',
  ...restProps
}) {
  const selectId = useId();
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const generatePagination = () => {
    const totalPageNumbers = siblingCount * 2 + 5;

    if (totalPageNumbers >= totalPages) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      const leftItemCount = 3 + 2 * siblingCount;
      const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
      return [...leftRange, '...', totalPages];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      const rightItemCount = 3 + 2 * siblingCount;
      const rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => totalPages - rightItemCount + i + 1
      );
      return [1, '...', ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      const middleRange = Array.from(
        { length: rightSiblingIndex - leftSiblingIndex + 1 },
        (_, i) => leftSiblingIndex + i
      );
      return [1, '...', ...middleRange, '...', totalPages];
    }

    return [];
  };

  const pages = generatePagination();

  const startRecord = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalCount);

  return (
    <nav
      className={`${styles.container} ${className}`}
      aria-label="Pagination Navigation"
      {...restProps}
    >
      <div className={styles.leftSection}>
        {showTotal && (
          <span className={styles.totalText}>
            Showing <strong>{startRecord.toLocaleString('en-IN')}</strong> to{' '}
            <strong>{endRecord.toLocaleString('en-IN')}</strong> of{' '}
            <strong>{totalCount.toLocaleString('en-IN')}</strong> entries
          </span>
        )}

        {showPageSizeSelector && onPageSizeChange && (
          <div className={styles.pageSizeSelector}>
            <label htmlFor={selectId}>Rows per page:</label>
            <select
              id={selectId}
              className={styles.select}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.btn}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          ‹
        </button>

        {pages.map((p, idx) => {
          if (p === '...') {
            return (
              <span key={`dots-${idx}`} className={styles.ellipsis}>
                …
              </span>
            );
          }

          const isCurrent = p === currentPage;
          return (
            <button
              key={`page-${p}`}
              type="button"
              className={`${styles.btn} ${isCurrent ? styles.btnActive : ''}`}
              onClick={() => onPageChange(Number(p))}
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={`Page ${p}`}
            >
              {p}
            </button>
          );
        })}

        <button
          type="button"
          className={styles.btn}
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </nav>
  );
}
