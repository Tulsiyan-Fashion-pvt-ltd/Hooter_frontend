import React from 'react';
import styles from '../styles/DataTable.module.css';
import Button from './Button';
import EmptyState from './EmptyState';

/**
 * Enterprise Design System DataTable Primitive
 *
 * Fully domain-agnostic, accessible, configurable HTML5 table.
 *
 * @param {Object} props
 * @param {Array<{
 *   key: string,
 *   header: React.ReactNode,
 *   width?: string|number,
 *   align?: 'left'|'center'|'right',
 *   sortable?: boolean,
 *   render?: (val: any, row: any, index: number) => React.ReactNode
 * }>} props.columns
 * @param {Array<Object>} props.data
 * @param {string | ((row: Object, index: number) => string|number)} [props.rowKey='id']
 * @param {boolean} [props.selectable=false]
 * @param {Array<string|number>} [props.selectedRowKeys=[]]
 * @param {(key: string|number, row: Object) => void} [props.onSelectRow]
 * @param {(selected: boolean, allRows: Object[]) => void} [props.onSelectAll]
 * @param {string} [props.sortColumn]
 * @param {'asc' | 'desc'} [props.sortDirection]
 * @param {(columnKey: string, nextDirection: 'asc'|'desc') => void} [props.onSort]
 * @param {boolean} [props.isLoading=false]
 * @param {string} [props.loadingMessage='Loading data...']
 * @param {string} [props.emptyMessage='No records found']
 * @param {React.ReactNode} [props.emptyIcon]
 * @param {React.ReactNode} [props.emptyAction]
 * @param {string} [props.error]
 * @param {Function} [props.onRetry]
 * @param {boolean} [props.hoverable=true]
 * @param {boolean} [props.zebra=false]
 * @param {boolean} [props.stickyHeader=true]
 * @param {'compact' | 'normal' | 'comfortable'} [props.density='normal']
 * @param {(row: Object, index: number) => void} [props.onRowClick]
 * @param {string} [props.title] - Optional title for a card header bar
 * @param {React.ReactNode} [props.headerContent] - Optional content rendered in header bar
 * @param {React.ReactNode} [props.selectionBanner] - Optional full-bleed banner rendered at top of card when rows are selected
 * @param {React.ReactNode} [props.footerContent] - Optional content rendered in footer bar
 * @param {React.ReactNode} [props.emptyContent] - Custom empty state element overriding default state container
 * @param {boolean} [props.allSelected] - Explicit boolean controlling the header select-all checkbox
 * @param {(row: Object, id: string|number, index: number) => boolean} [props.isRowSelected] - Custom row selection predicate
 * @param {string | ((row: Object, index: number, isSelected: boolean) => string)} [props.rowClassName] - Additional row classes
 * @param {string} [props.tableWrapperClassName='']
 * @param {string} [props.tableClassName='']
 * @param {string} [props.className='']
 */
export default function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  selectable = false,
  selectedRowKeys = [],
  allSelected,
  isRowSelected,
  onSelectRow,
  onSelectAll,
  sortColumn,
  sortDirection,
  onSort,
  isLoading = false,
  emptyMessage = 'No records found',
  emptyIcon,
  emptyAction,
  emptyContent,
  error,
  onRetry,
  hoverable = true,
  zebra = false,
  stickyHeader = true,
  density = 'normal',
  title,
  headerContent,
  selectionBanner,
  footerContent,
  onRowClick,
  rowClassName,
  tableWrapperClassName = '',
  tableClassName = '',
  className = '',
  ...restProps
}) {
  const getRowId = (row, index) => {
    if (typeof rowKey === 'function') return rowKey(row, index);
    return row[rowKey] !== undefined ? row[rowKey] : index;
  };

  const checkRowSelected = (id, row, index) => {
    if (typeof isRowSelected === 'function') {
      return isRowSelected(row, id, index);
    }
    if (selectedRowKeys instanceof Set) {
      return selectedRowKeys.has(id);
    }
    if (Array.isArray(selectedRowKeys)) {
      return selectedRowKeys.includes(id);
    }
    return false;
  };

  const isAllSelected =
    typeof allSelected === 'boolean'
      ? allSelected
      : data.length > 0 && data.every((row, idx) => checkRowSelected(getRowId(row, idx), row, idx));

  const handleSelectAll = (e) => {
    if (onSelectAll) {
      onSelectAll(e.target.checked, data);
    }
  };

  const handleHeaderSort = (col) => {
    if (!col.sortable || !onSort) return;
    const isCurrent = sortColumn === col.key;
    const nextDirection = isCurrent && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(col.key, nextDirection);
  };

  const containerClasses = [
    styles.container,
    styles[`density-${density}`] || styles['density-normal'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const tableClasses = [
    styles.table,
    hoverable ? styles.hoverable : '',
    stickyHeader ? styles.stickyHeader : '',
    tableClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const totalColSpan = columns.length + (selectable ? 1 : 0);

  return (
    <div className={containerClasses} {...restProps}>
      {selectionBanner}
      {(title || headerContent) && (
        <div className={styles.cardHeader}>
          {title && <h2 className={styles.cardTitle}>{title}</h2>}
          {headerContent}
        </div>
      )}
      <div className={`${styles.tableWrapper} ${tableWrapperClassName}`.trim()}>
        <table className={tableClasses}>
          <thead>
            <tr>
              {selectable && (
                <th className={`${styles.th} ${styles.checkboxCell}`} scope="col">
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortColumn === col.key;
                const alignClass = styles[`align-${col.align || 'left'}`];
                const sortableClass = col.sortable ? styles.thSortable : '';
                const customHeaderClass = col.headerClassName || '';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    style={col.width ? { width: col.width } : undefined}
                    className={`${styles.th} ${alignClass} ${sortableClass} ${customHeaderClass}`.trim()}
                    onClick={() => handleHeaderSort(col)}
                    aria-sort={
                      isSorted
                        ? sortDirection === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    <div className={styles.sortHeaderContent}>
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className={`${styles.sortIcon} ${isSorted ? styles.sortActive : ''}`} aria-hidden="true">
                          {isSorted ? (
                            sortDirection === 'asc' ? '▲' : '▼'
                          ) : (
                            '⇅'
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={`loading-row-${rIdx}`} className={styles.skeletonRow}>
                  {selectable && (
                    <td className={styles.checkboxCell}>
                      <div className={styles.skeletonBar} style={{ width: 16 }} />
                    </td>
                  )}
                  {columns.map((col, cIdx) => (
                    <td key={`loading-cell-${cIdx}`} className={styles.td}>
                      <div className={styles.skeletonBar} style={{ width: `${60 + (cIdx * 10) % 35}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={totalColSpan}>
                  <div className={styles.errorState}>
                    <p className={styles.errorText}>⚠ {error}</p>
                    {onRetry && (
                      <Button variant="ghost" size="sm" onClick={onRetry}>
                        Try again
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={totalColSpan}>
                  {emptyContent || (
                    <EmptyState
                      size="compact"
                      icon={emptyIcon}
                      title={emptyMessage}
                      primaryAction={emptyAction}
                    />
                  )}
                </td>
              </tr>
            ) : (
              data.map((row, index) => {
                const id = getRowId(row, index);
                const isSelected = checkRowSelected(id, row, index);
                const customRowClass =
                  typeof rowClassName === 'function'
                    ? rowClassName(row, index, isSelected)
                    : rowClassName || '';

                const rowClasses = [
                  styles.row,
                  zebra ? styles.zebra : '',
                  onRowClick ? styles.rowClickable : '',
                  isSelected ? styles.rowSelected : '',
                  customRowClass,
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <tr
                    key={id}
                    className={rowClasses}
                    onClick={onRowClick ? () => onRowClick(row, index) : undefined}
                  >
                    {selectable && (
                      <td
                        className={`${styles.td} ${styles.checkboxCell}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          checked={isSelected}
                          onChange={() => onSelectRow && onSelectRow(id, row)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => {
                      const cellValue = row[col.key];
                      const alignClass = styles[`align-${col.align || 'left'}`];
                      const customCellClass = col.className || '';

                      return (
                        <td key={col.key} className={`${styles.td} ${alignClass} ${customCellClass}`.trim()}>
                          {col.render ? col.render(cellValue, row, index) : cellValue !== undefined && cellValue !== null ? String(cellValue) : '—'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footerContent && <div className={styles.cardFooter}>{footerContent}</div>}
    </div>
  );
}
