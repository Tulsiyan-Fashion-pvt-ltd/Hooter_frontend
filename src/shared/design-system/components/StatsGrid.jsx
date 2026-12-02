import React from 'react';
import styles from './StatsGrid.module.css';

/**
 * Enterprise Design System StatsGrid Component
 *
 * Responsive grid container for StatsCard metrics, supporting 1-6 column layouts
 * or responsive auto-fitting with built-in breakpoint downscaling.
 *
 * @param {Object} props
 * @param {1 | 2 | 3 | 4 | 5 | 6 | 'auto'} [props.columns='auto'] - Column configuration
 * @param {'sm' | 'md' | 'lg'} [props.gap='md'] - Spacing between cards
 * @param {React.ReactNode} props.children - StatsCard elements
 * @param {string} [props.className=''] - Additional container classes
 */
export default function StatsGrid({
  columns = 'auto',
  gap = 'md',
  children,
  className = '',
  ...restProps
}) {
  const gridClasses = [
    styles.gridContainer,
    styles[`cols-${columns}`] || styles['cols-auto'],
    styles[`gap-${gap}`] || styles['gap-md'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={gridClasses} {...restProps}>
      {children}
    </div>
  );
}
