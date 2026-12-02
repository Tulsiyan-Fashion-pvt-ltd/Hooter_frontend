import React, { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import styles from './Drawer.module.css';

let openDrawerCount = 0;

/**
 * Enterprise Design System Drawer Primitive
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {React.ReactNode} [props.title]
 * @param {React.ReactNode} [props.subtitle]
 * @param {'right' | 'left'} [props.position='right']
 * @param {'sm' | 'md' | 'lg' | 'full'} [props.size='md']
 * @param {React.ReactNode} [props.footerSlot]
 * @param {boolean} [props.closeOnEsc=true]
 * @param {boolean} [props.closeOnOverlayClick=true]
 * @param {boolean} [props.showCloseButton=true]
 * @param {boolean} [props.inline=false] - When true, renders in-flow as a docked side-panel (no portal, no backdrop)
 * @param {React.ReactNode} props.children
 * @param {string} [props.className='']
 * @param {string} [props.headerClassName='']
 * @param {string} [props.bodyClassName='']
 * @param {string} [props.footerClassName='']
 * @param {string} [props.overlayClassName='']
 */
export default function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  position = 'right',
  size = 'md',
  footerSlot,
  closeOnEsc = true,
  closeOnOverlayClick = true,
  showCloseButton = true,
  inline = false,
  children,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  overlayClassName = '',
  ...restProps
}) {
  const drawerRef = useRef(null);
  const previousActiveElement = useRef(null);
  const titleId = useId();
  const subId = useId();

  useEffect(() => {
    if (!isOpen) return;

    if (!inline) {
      previousActiveElement.current = document.activeElement;
      openDrawerCount += 1;
      if (openDrawerCount === 1) {
        document.body.style.overflow = 'hidden';
      }
    }

    const handleKeyDown = (e) => {
      if (closeOnEsc && e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      } else if (!inline && e.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll(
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
      document.removeEventListener('keydown', handleKeyDown);
      if (!inline) {
        openDrawerCount = Math.max(0, openDrawerCount - 1);
        if (openDrawerCount === 0) {
          document.body.style.overflow = '';
        }
        if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
          previousActiveElement.current.focus();
        }
      }
    };
  }, [isOpen, closeOnEsc, onClose, inline]);

  if (!isOpen) return null;

  const drawerClasses = [
    inline ? styles.inlineDrawer : styles.drawer,
    !inline && (styles[`position-${position}`] || styles['position-right']),
    !inline && (styles[`size-${size}`] || styles['size-md']),
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleOverlayClick = () => {
    if (closeOnOverlayClick) {
      onClose?.();
    }
  };

  const drawerInner = (
    <aside
      ref={drawerRef}
      className={drawerClasses}
      role="dialog"
      aria-modal={!inline}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subId : undefined}
      tabIndex={-1}
      {...restProps}
    >
      {(title || showCloseButton) && (
        <div className={`${styles.header} ${headerClassName}`.trim()}>
          <div className={styles.headerText}>
            {title && (
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
            )}
            {subtitle && (
              <p id={subId} className={styles.subtitle}>
                {subtitle}
              </p>
            )}
          </div>

          {showCloseButton && (
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close drawer"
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

      {footerSlot && (
        <div className={`${styles.footer} ${footerClassName}`.trim()}>
          {footerSlot}
        </div>
      )}
    </aside>
  );

  if (inline) {
    return drawerInner;
  }

  const drawerContent = (
    <>
      <div
        className={`${styles.overlay} ${overlayClassName}`.trim()}
        onClick={handleOverlayClick}
        aria-hidden="true"
      />
      {drawerInner}
    </>
  );

  return typeof document !== 'undefined'
    ? createPortal(drawerContent, document.body)
    : drawerContent;
}
