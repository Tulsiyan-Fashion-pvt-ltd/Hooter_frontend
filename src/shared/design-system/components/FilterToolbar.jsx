import React from 'react';
import styles from '../styles/FilterToolbar.module.css';

/**
 * Enterprise Design System FilterToolbar Component
 *
 * Standardized controls bar providing responsive alignment for search inputs,
 * segmented filter tabs, dropdowns, and export/action buttons.
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.left] - Content for the left section (e.g. filter pills or search)
 * @param {React.ReactNode} [props.right] - Content for the right section (e.g. secondary filters, action buttons)
 * @param {React.ReactNode} [props.children] - Standard children rendered if left/right are not specified
 * @param {string} [props.className=''] - Additional container classes
 */
export default function FilterToolbar({
  left,
  right,
  children,
  className = '',
  ...restProps
}) {
  return (
    <div className={`${styles.toolbar} ${className}`.trim()} {...restProps}>
      {left || right ? (
        <>
          {left && <div className={styles.leftArea}>{left}</div>}
          {right && <div className={styles.rightArea}>{right}</div>}
        </>
      ) : (
        children
      )}
    </div>
  );
}
