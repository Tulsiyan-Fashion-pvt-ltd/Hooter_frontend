import React from 'react';
import styles from '../styles/StatusBadge.module.css';
import { getStatusVariant } from '../statusUtils';

/**
 * Enterprise Design System StatusBadge Component
 *
 * Pre-configured status badge standardizing semantic background colors, text,
 * and 6px status indicator dots across all application modules.
 *
 * @param {Object} props
 * @param {string} props.status - Business status string (e.g., 'Delivered', 'Processing', 'Active')
 * @param {'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral'} [props.variant] - Explicit variant override
 * @param {boolean} [props.dot=true] - Whether to render the circular 6px status indicator dot
 * @param {React.ReactNode} [props.label] - Custom display label (defaults to props.status)
 * @param {'sm' | 'md'} [props.size='md'] - Sizing scale
 * @param {string} [props.className=''] - Additional container classes
 */
export default function StatusBadge({
  status,
  variant,
  dot = true,
  label,
  size = 'md',
  className = '',
  ...restProps
}) {
  const resolvedVariant = variant || getStatusVariant(status);
  const displayText = label !== undefined ? label : status;

  const badgeClasses = [
    styles.badge,
    styles[`variant-${resolvedVariant}`] || styles['variant-neutral'],
    styles[`size-${size}`] || styles['size-md'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={badgeClasses} {...restProps}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      <span>{displayText}</span>
    </span>
  );
}
