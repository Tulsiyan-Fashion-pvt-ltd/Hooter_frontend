import React from 'react';
import styles from './Card.module.css';

/**
 * Enterprise Design System Card Primitive
 *
 * @param {Object} props
 * @param {'default' | 'metric' | 'panel' | 'interactive'} [props.variant='default']
 * @param {'none' | 'sm' | 'md' | 'lg'} [props.padding='md']
 * @param {React.ReactNode} [props.title]
 * @param {React.ReactNode} [props.subtitle]
 * @param {React.ReactNode} [props.actionSlot]
 * @param {React.ReactNode} [props.icon]
 * @param {string} [props.iconBoxClassName='']
 * @param {boolean} [props.hoverable=false]
 * @param {React.ReactNode} [props.footer]
 * @param {React.ReactNode} props.children
 * @param {string} [props.className='']
 * @param {Function} [props.onClick]
 */
export default function Card({
  variant = 'default',
  padding = 'md',
  title,
  subtitle,
  actionSlot,
  icon,
  iconBoxClassName = '',
  hoverable = false,
  footer,
  children,
  className = '',
  onClick,
  ...restProps
}) {
  const isInteractive = variant === 'interactive' || hoverable || Boolean(onClick);

  const cardClasses = [
    styles.card,
    styles[`variant-${variant}`] || styles['variant-default'],
    styles[`padding-${padding}`] || styles['padding-md'],
    isInteractive ? styles.hoverable : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const hasHeader = title || subtitle || actionSlot || icon;

  return (
    <div
      className={cardClasses}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      {...restProps}
    >
      {hasHeader && (
        <div className={styles.header}>
          <div className={styles.headerText}>
            {title && (
              <h3 className={styles.title}>{title}</h3>
            )}
            {subtitle && (
              <p className={styles.subtitle}>{subtitle}</p>
            )}
          </div>

          <div className={styles.actions}>
            {actionSlot}
            {icon && (
              <div className={`${styles.iconBox} ${iconBoxClassName}`}>
                {icon}
              </div>
            )}
          </div>
        </div>
      )}

      <div className={styles.body}>{children}</div>

      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
