import React, { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import styles from './Modal.module.css';

let openModalCount = 0;

/**
 * Enterprise Design System Modal Primitive
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {React.ReactNode} [props.title]
 * @param {React.ReactNode} [props.description]
 * @param {React.ReactNode} [props.headerIcon]
 * @param {'sm' | 'md' | 'lg' | 'xl' | 'full'} [props.size='md']
 * @param {React.ReactNode} [props.footerActions]
 * @param {boolean} [props.closeOnEsc=true]
 * @param {boolean} [props.closeOnOverlayClick=true]
 * @param {boolean} [props.showCloseButton=true]
 * @param {boolean} [props.isLoading=false]
 * @param {React.ReactNode} props.children
 * @param {string} [props.className='']
 * @param {string} [props.headerClassName='']
 * @param {string} [props.bodyClassName='']
 * @param {string} [props.footerClassName='']
 * @param {string} [props.overlayClassName='']
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  headerIcon,
  size = 'md',
  footerActions,
  closeOnEsc = true,
  closeOnOverlayClick = true,
  showCloseButton = true,
  isLoading = false,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  overlayClassName = '',
  ...restProps
}) {
  const modalRef = useRef(null);
  const previousActiveElement = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!isOpen) return;

    previousActiveElement.current = document.activeElement;
    openModalCount += 1;
    if (openModalCount === 1) {
      document.body.style.overflow = 'hidden';
    }

    const timer = setTimeout(() => {
      if (modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          modalRef.current.focus?.();
        }
      }
    }, 16);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (closeOnEsc && !isLoading) {
          e.stopPropagation();
          onClose?.();
        }
      } else if (e.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = '';
      }
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen, closeOnEsc, onClose, isLoading]);

  if (!isOpen) return null;

  const modalClasses = [
    styles.modal,
    styles[`size-${size}`] || styles['size-md'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && !isLoading && e.target === e.currentTarget) {
      onClose?.();
    }
  };

  const modalContent = (
    <div
      className={`${styles.overlay} ${overlayClassName}`.trim()}
      onClick={handleOverlayClick}
      role="presentation"
    >
      <div
        ref={modalRef}
        className={modalClasses}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        {...restProps}
      >
        {(title || headerIcon || showCloseButton) && (
          <div className={`${styles.header} ${headerClassName}`.trim()}>
            <div className={headerIcon ? styles.headerWithIcon : styles.headerText}>
              {headerIcon && <div className={styles.headerIcon}>{headerIcon}</div>}
              <div className={styles.headerText}>
                {title && (
                  <h2 id={titleId} className={styles.title}>
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className={styles.description}>
                    {description}
                  </p>
                )}
              </div>
            </div>

            {showCloseButton && (
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close dialog"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className={`${styles.body} ${bodyClassName}`.trim()}>{children}</div>

        {footerActions && (
          <div className={`${styles.footer} ${footerClassName}`.trim()}>
            {footerActions}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
