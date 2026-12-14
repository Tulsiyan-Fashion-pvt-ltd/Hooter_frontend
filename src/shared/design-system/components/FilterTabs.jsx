import React from 'react';
import styles from '../styles/FilterTabs.module.css';

/**
 * Enterprise Design System FilterTabs Component
 *
 * Provides consistent segmented control tabs for data filtering.
 * Eliminates ad-hoc color clashes by standardizing pill tabs and underline tabs.
 *
 * @param {Object} props
 * @param {Array<{ id: string, label: string, count?: number|string }>} props.tabs - Tab list
 * @param {string} props.activeTab - Currently active tab identifier
 * @param {(tabId: string) => void} props.onChange - Tab selection handler
 * @param {'pill' | 'underline'} [props.variant='pill'] - Tab appearance style
 * @param {'primary' | 'slate'} [props.activeColor='primary'] - Active indicator tone (primary blue or dark slate)
 * @param {'sm' | 'md'} [props.size='md'] - Sizing scale
 * @param {string} [props.className=''] - Additional container classes
 */
export default function FilterTabs({
  tabs = [],
  activeTab,
  onChange,
  variant = 'pill',
  activeColor = 'primary',
  size = 'md',
  className = '',
  ...restProps
}) {
  if (variant === 'underline') {
    return (
      <nav
        className={`${styles.underlineContainer} ${className}`.trim()}
        aria-label="Filter navigation"
        {...restProps}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`${styles.underlineBtn} ${isActive ? styles.underlineActive : ''}`}
              onClick={() => onChange && onChange(tab.id)}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`${styles.countBadge} ${isActive ? styles.countBadgeActive : ''}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div
      className={`${styles.tabsContainer} ${className}`.trim()}
      role="tablist"
      aria-label="Filter options"
      {...restProps}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const activeClass =
          activeColor === 'slate'
            ? styles.pillActiveSlate
            : styles.pillActivePrimary;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`${styles.pillBtn} ${styles[`size-${size}`] || styles['size-md']} ${
              isActive ? activeClass : ''
            }`}
            onClick={() => onChange && onChange(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className={`${styles.countBadge} ${isActive ? styles.countBadgeActive : ''}`}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
