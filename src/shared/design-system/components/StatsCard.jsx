import React from 'react';
import styles from './StatsCard.module.css';

/**
 * Enterprise Design System StatsCard Component
 *
 * Unified KPI metric card standardizing large metrics (26px), labels (13px),
 * subtext tone coloring, trend indicators, and optional colored icon badges.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.label - KPI metric label
 * @param {string | number} props.value - Primary metric number or value
 * @param {React.ReactNode} [props.subtext] - Supplementary text (e.g., 'All stages', 'Action needed')
 * @param {'neutral' | 'success' | 'warning' | 'danger' | 'info'} [props.subType='neutral'] - Color tone for subtext
 * @param {{ value: string|number, direction?: 'up'|'down', isPositive?: boolean }} [props.trend] - Trend data indicator
 * @param {React.ReactNode} [props.icon] - Optional icon element
 * @param {'blue' | 'purple' | 'green' | 'amber' | 'red' | 'neutral'} [props.iconVariant='blue'] - Icon box background tone
 * @param {boolean} [props.hoverable=true] - Whether card elevates on hover
 * @param {Function} [props.onClick] - Click handler for interactive cards
 * @param {string} [props.className=''] - Additional container classes
 */
export default function StatsCard({
  label,
  value,
  subtext,
  subType = 'neutral',
  trend,
  icon,
  iconVariant = 'blue',
  hoverable = true,
  onClick,
  className = '',
  ...restProps
}) {
  const isClickable = Boolean(onClick);

  const cardClasses = [
    styles.statsCard,
    hoverable ? styles.hoverable : '',
    isClickable ? styles.clickable : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const formatTrend = () => {
    if (!trend) return null;
    const isUp = trend.direction === 'up' || (trend.direction === undefined && Number(trend.value) >= 0);
    const arrow = isUp ? '↑' : '↓';
    const isPositive = trend.isPositive !== undefined ? trend.isPositive : isUp;

    return (
      <span className={`${styles.trend} ${isPositive ? styles.trendPositive : styles.trendNegative}`}>
        {arrow} {trend.value}
      </span>
    );
  };

  return (
    <div
      className={cardClasses}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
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
      <div className={styles.topRow}>
        <span className={styles.label}>{label}</span>
        {icon && (
          <div className={`${styles.iconBox} ${styles[`iconVariant-${iconVariant}`] || styles['iconVariant-blue']}`}>
            {icon}
          </div>
        )}
      </div>

      <div className={styles.value}>{value}</div>

      {(subtext || trend) && (
        <div className={styles.footer}>
          {trend && formatTrend()}
          {subtext && (
            <span className={`${styles.subtext} ${styles[`subType-${subType}`] || styles['subType-neutral']}`}>
              {subtext}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
