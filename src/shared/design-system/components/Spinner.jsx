import React from 'react';
import styles from './Spinner.module.css';

/**
 * Canonical Enterprise Design System Spinner
 *
 * When invoked with no `size` prop (e.g. `<Spinner />` or `<Spinner overlay />`),
 * renders a full-container overlay loader for route Suspense and blocking form states.
 * When invoked with `size` (`'sm' | 'md' | 'lg'`), renders an inline indicator.
 *
 * @param {Object} props
 * @param {'sm' | 'md' | 'lg'} [props.size]
 * @param {boolean} [props.overlay]
 * @param {Object} [props.style]
 * @param {string} [props.className='']
 * @param {string} [props.label='Loading']
 */
export function Spinner({
  size,
  overlay = size === undefined,
  style,
  className = '',
  label = 'Loading',
}) {
  const resolvedSize = size || 'lg';
  const ringClasses = [
    styles.spinner,
    styles[`spinner-${resolvedSize}`] || styles['spinner-lg'],
    !overlay ? className : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ring = (
    <span className={ringClasses} role="status" aria-label={label} />
  );

  if (!overlay) {
    return ring;
  }

  return (
    <div
      className={`${styles.spinnerContainer} ${className}`.trim()}
      style={style}
      aria-busy="true"
    >
      {ring}
    </div>
  );
}

export default Spinner;
