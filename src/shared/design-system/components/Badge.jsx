import React from 'react';
import styles from './Badge.module.css';

const STYLE_TYPES = new Set(['subtle', 'solid', 'outline']);

/**
 * Enterprise Design System Badge Primitive
 *
 * Supports both `{ variant: colorTone, styleType }` and `{ tone: colorTone, variant: styleType }`
 * conventions so all consumers and the showcase behave identically.
 *
 * @param {Object} props
 * @param {'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'subtle' | 'solid' | 'outline'} [props.variant='neutral']
 * @param {'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'} [props.tone]
 * @param {'subtle' | 'solid' | 'outline'} [props.styleType='subtle']
 * @param {'sm' | 'md'} [props.size='md']
 * @param {boolean} [props.dot=false]
 * @param {React.ReactNode} [props.icon]
 * @param {React.ReactNode} props.children
 * @param {string} [props.className='']
 */
export default function Badge({
  variant = 'neutral',
  tone,
  styleType = 'subtle',
  size = 'md',
  dot = false,
  icon,
  children,
  className = '',
  ...restProps
}) {
  const isVariantStyleType = STYLE_TYPES.has(variant);
  const resolvedColor = tone || (isVariantStyleType ? 'neutral' : variant);
  const resolvedStyleType = isVariantStyleType ? variant : styleType;

  const badgeClasses = [
    styles.badge,
    styles[`variant-${resolvedColor}`] || styles['variant-neutral'],
    styles[`style-${resolvedStyleType}`] || styles['style-subtle'],
    styles[`size-${size}`] || styles['size-md'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={badgeClasses} {...restProps}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {icon && <span className={styles.icon}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
