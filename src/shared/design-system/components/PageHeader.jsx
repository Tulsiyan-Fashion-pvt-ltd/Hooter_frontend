import React from 'react';
import styles from './PageHeader.module.css';

/**
 * Enterprise Design System PageHeader Component
 *
 * Provides a standardized header layout for major dashboard modules.
 * Includes title, subtitle, optional metadata/timestamp, breadcrumb slot,
 * action button group, and sub-tab navigation.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.title - Primary page heading string or node
 * @param {React.ReactNode} [props.subtitle] - Explanatory subtitle or description
 * @param {React.ReactNode} [props.meta] - Supplementary metadata (timestamp, item count, badge)
 * @param {React.ReactNode} [props.actions] - Right-aligned button or action slot
 * @param {React.ReactNode} [props.breadcrumbs] - Route breadcrumb navigation element
 * @param {React.ReactNode} [props.tabs] - Sub-navigation tab strip below header
 * @param {string} [props.className=''] - Additional container classes
 */
export default function PageHeader({
  title,
  subtitle,
  meta,
  actions,
  breadcrumbs,
  tabs,
  className = '',
  ...restProps
}) {
  return (
    <header className={`${styles.headerContainer} ${className}`.trim()} {...restProps}>
      {breadcrumbs && <div className={styles.breadcrumbs}>{breadcrumbs}</div>}

      <div className={styles.topRow}>
        <div className={styles.titleArea}>
          {typeof title === 'string' ? (
            <h1 className={styles.title}>{title}</h1>
          ) : (
            title
          )}

          {(subtitle || meta) && (
            <div className={styles.subtitleArea}>
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
              {subtitle && meta && <span className={styles.metaSeparator}>•</span>}
              {meta && (
                typeof meta === 'string' ? (
                  <span className={styles.metaText}>{meta}</span>
                ) : (
                  meta
                )
              )}
            </div>
          )}
        </div>

        {actions && <div className={styles.actions}>{actions}</div>}
      </div>

      {tabs && <div className={styles.tabsArea}>{tabs}</div>}
    </header>
  );
}
