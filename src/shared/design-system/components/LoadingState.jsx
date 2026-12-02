import React from 'react';
import styles from './LoadingState.module.css';
import { Spinner } from './Spinner';

export { Spinner };

/**
 * Standalone Skeleton Shimmer Component
 */
export function Skeleton({
  width = '100%',
  height = '16px',
  borderRadius = 'var(--radius-sm)',
  className = '',
  style = {},
}) {
  return (
    <div
      className={`${styles.skeleton} ${className}`}
      style={{ width, height, borderRadius, ...style }}
      aria-hidden="true"
    />
  );
}

/**
 * Enterprise Design System LoadingState Primitive
 *
 * @param {Object} props
 * @param {'spinner' | 'skeletonTable' | 'skeletonCard' | 'overlay'} [props.type='spinner']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {string} [props.message]
 * @param {number} [props.rows=4]
 * @param {number} [props.columns=4]
 * @param {number} [props.cards=4]
 * @param {string} [props.className='']
 */
export default function LoadingState({
  type = 'spinner',
  size = 'md',
  message,
  rows = 4,
  columns = 4,
  cards = 4,
  className = '',
  ...restProps
}) {
  if (type === 'overlay') {
    return (
      <div className={styles.overlay} role="dialog" aria-modal="true">
        <Spinner size="lg" />
        {message && <p className={styles.message}>{message}</p>}
      </div>
    );
  }

  if (type === 'skeletonTable') {
    return (
      <div className={`${styles.skeletonTable} ${className}`} aria-busy="true" {...restProps}>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={`skel-row-${rIdx}`} className={styles.skeletonTableRow}>
            {Array.from({ length: columns }).map((_, cIdx) => (
              <div
                key={`skel-cell-${cIdx}`}
                className={`${styles.skeleton} ${styles.skeletonTableCell}`}
                style={{ width: `${60 + (cIdx * 10) % 35}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (type === 'skeletonCard') {
    return (
      <div className={`${styles.skeletonCardGrid} ${className}`} aria-busy="true" {...restProps}>
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={`skel-card-${idx}`}
            className={`${styles.skeleton} ${styles.skeletonCard}`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${className}`} aria-busy="true" {...restProps}>
      <Spinner size={size} />
      {message && <p className={styles.message}>{message}</p>}
    </div>
  );
}
