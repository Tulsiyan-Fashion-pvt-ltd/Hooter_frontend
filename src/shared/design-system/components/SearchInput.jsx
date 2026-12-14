import React, { useRef } from 'react';
import styles from '../styles/SearchInput.module.css';

/**
 * Enterprise Design System SearchInput Primitive
 *
 * @param {Object} props
 * @param {string} [props.value]
 * @param {Function} [props.onChange]
 * @param {Function} [props.onClear]
 * @param {string} [props.placeholder='Search...']
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 * @param {string} [props.shortcutHint]
 * @param {boolean} [props.fullWidth=false]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.className='']
 * @param {React.Ref} [props.inputRef]
 */
export default function SearchInput({
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  size = 'md',
  shortcutHint,
  fullWidth = false,
  disabled = false,
  className = '',
  inputRef,
  ...restProps
}) {
  const localRef = useRef(null);
  const activeInputRef = inputRef || localRef;

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange({ target: { value: '' } });
    }
    if (activeInputRef.current) {
      activeInputRef.current.focus();
    }
  };

  const containerClasses = [
    styles.container,
    styles[`size-${size}`] || styles['size-md'],
    fullWidth ? styles.fullWidth : '',
    disabled ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClasses}>
      <span className={styles.searchIcon} aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>

      <input
        ref={activeInputRef}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={styles.input}
        aria-label={placeholder}
        {...restProps}
      />

      <div className={styles.actions}>
        {value && !disabled && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={handleClear}
            title="Clear search"
            aria-label="Clear search"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}

        {shortcutHint && !value && (
          <kbd className={styles.shortcutHint} aria-hidden="true">
            {shortcutHint}
          </kbd>
        )}
      </div>
    </div>
  );
}
