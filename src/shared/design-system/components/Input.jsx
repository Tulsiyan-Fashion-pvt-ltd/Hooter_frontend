import React, { useId, forwardRef } from 'react';
import styles from './Input.module.css';

/**
 * Enterprise Design System Input Primitive
 *
 * @param {Object} props
 * @param {string} [props.label]
 * @param {string} [props.error]
 * @param {string} [props.helperText]
 * @param {boolean} [props.required=false]
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {'default' | 'filled'} [props.variant='default']
 * @param {React.ReactNode} [props.prefixIcon]
 * @param {React.ReactNode} [props.suffixIcon]
 * @param {boolean} [props.fullWidth=false]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.id]
 * @param {string} [props.className='']
 * @param {string} [props.inputClassName='']
 */
const Input = forwardRef(function Input({
  label,
  error,
  helperText,
  required = false,
  size = 'md',
  variant = 'default',
  prefixIcon,
  suffixIcon,
  fullWidth = false,
  disabled = false,
  id,
  className = '',
  inputClassName = '',
  type = 'text',
  ...restProps
}, ref) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const wrapperClasses = [
    styles.wrapper,
    styles[`size-${size}`] || styles['size-md'],
    styles[`variant-${variant}`] || styles['variant-default'],
    fullWidth ? styles.fullWidth : '',
    error ? styles.hasError : '',
    disabled ? styles.disabled : '',
    prefixIcon ? styles.hasPrefix : '',
    suffixIcon ? styles.hasSuffix : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [styles.input, inputClassName].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          <span>{label}</span>
          {required && <span className={styles.requiredStar} aria-hidden="true">*</span>}
        </label>
      )}

      <div className={styles.inputContainer}>
        {prefixIcon && <span className={styles.prefixIcon}>{prefixIcon}</span>}

        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          required={required}
          className={inputClasses}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          {...restProps}
        />

        {suffixIcon && <span className={styles.suffixIcon}>{suffixIcon}</span>}
      </div>

      {error ? (
        <span id={errorId} className={styles.errorText} role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={helperId} className={styles.helperText}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
});

export default Input;
