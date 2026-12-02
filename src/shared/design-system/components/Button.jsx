import React, { forwardRef } from 'react';
import styles from './Button.module.css';

/**
 * Enterprise Design System Button Primitive
 *
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-outline' | 'pill'} [props.variant='primary']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {boolean} [props.isLoading=false]
 * @param {boolean} [props.disabled=false]
 * @param {boolean} [props.fullWidth=false]
 * @param {boolean} [props.iconOnly=false]
 * @param {React.ReactNode} [props.leftIcon]
 * @param {React.ReactNode} [props.rightIcon]
 * @param {'button' | 'submit' | 'reset'} [props.type='button']
 * @param {React.ReactNode} [props.children]
 * @param {string} [props.className='']
 * @param {Function} [props.onClick]
 */
const Button = forwardRef(function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  iconOnly = false,
  leftIcon = null,
  rightIcon = null,
  type = 'button',
  children,
  className = '',
  onClick,
  ...restProps
}, ref) {
  const isDisabled = disabled || isLoading;
  const hasChildren = children !== undefined && children !== null && children !== '';
  const isIconOnly = iconOnly || (!hasChildren && Boolean(leftIcon || rightIcon));

  const classNames = [
    styles.button,
    styles[`variant-${variant}`] || styles['variant-primary'],
    styles[`size-${size}`] || styles['size-md'],
    isIconOnly ? styles.iconOnly : '',
    fullWidth ? styles.fullWidth : '',
    isDisabled ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classNames}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
      {...restProps}
    >
      {isLoading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : leftIcon ? (
        <span className={styles.icon}>{leftIcon}</span>
      ) : null}

      {hasChildren && <span>{children}</span>}

      {!isLoading && rightIcon ? (
        <span className={styles.icon}>{rightIcon}</span>
      ) : null}
    </button>
  );
});

export default Button;
