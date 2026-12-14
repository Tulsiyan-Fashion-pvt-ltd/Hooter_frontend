import React from 'react';
import styles from '../styles/EmptyState.module.css';

/**
 * Enterprise Design System EmptyState Primitive
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.icon]
 * @param {React.ReactNode} props.title
 * @param {React.ReactNode} [props.description]
 * @param {React.ReactNode} [props.primaryAction]
 * @param {React.ReactNode} [props.secondaryAction]
 * @param {'compact' | 'normal' | 'large'} [props.size='normal']
 * @param {string} [props.className='']
 */
export default function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  size = 'normal',
  className = '',
  ...restProps
}) {
  const containerClasses = [
    styles.container,
    styles[`size-${size}`] || styles['size-normal'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const defaultIcon = (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );

  return (
    <div className={containerClasses} {...restProps}>
      <div className={styles.iconWrapper} aria-hidden="true">
        {icon || defaultIcon}
      </div>

      {title && <h3 className={styles.title}>{title}</h3>}

      {description && <p className={styles.description}>{description}</p>}

      {(primaryAction || secondaryAction) && (
        <div className={styles.actions}>
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
