import React, { useId, forwardRef } from 'react';
import styles from './Select.module.css';

/**
 * Enterprise Design System Select Primitive
 *
 * @param {Object} props
 * @param {string} [props.label]
 * @param {string} [props.error]
 * @param {string} [props.helperText]
 * @param {boolean} [props.required=false]
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {Array<{ value: string|number, label: string, disabled?: boolean } | string>} [props.options=[]]
 * @param {React.ReactNode} [props.children]
 * @param {string|number} [props.value]
 * @param {Function} [props.onChange]
 * @param {string} [props.placeholder]
 * @param {boolean} [props.fullWidth=false]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.id]
 * @param {string} [props.className='']
 * @param {string} [props.selectClassName='']
 */
const Select = forwardRef(function Select({
  label,
  error,
  helperText,
  required = false,
  size = 'md',
  options = [],
  children,
  value,
  onChange,
  placeholder,
  fullWidth = false,
  disabled = false,
  id,
  className = '',
  selectClassName = '',
  ...restProps
}, ref) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const wrapperClasses = [
    styles.wrapper,
    styles[`size-${size}`] || styles['size-md'],
    fullWidth ? styles.fullWidth : '',
    error ? styles.hasError : '',
    disabled ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const selectClasses = [styles.select, selectClassName].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          <span>{label}</span>
          {required && <span className={styles.requiredStar} aria-hidden="true">*</span>}
        </label>
      )}

      <div className={styles.selectContainer}>
        <select
          ref={ref}
          id={selectId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={selectClasses}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          {...restProps}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {children
            ? children
            : options.map((opt, index) => {
                const isObject = typeof opt === 'object' && opt !== null;
                const optVal = isObject ? opt.value : opt;
                const optLabel = isObject ? opt.label : opt;
                const optDisabled = isObject ? opt.disabled : false;

                return (
                  <option key={`${optVal}-${index}`} value={optVal} disabled={optDisabled}>
                    {optLabel}
                  </option>
                );
              })}
        </select>

        <span className={styles.chevronIcon} aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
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

export default Select;
