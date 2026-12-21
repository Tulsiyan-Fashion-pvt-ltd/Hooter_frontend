import styles from '../styles/Toast.module.css';

/**
 * Enterprise Design System Toast Primitive
 *
 * Backward-compatible with legacy `{ message, type: 'green'|'yellow'|'red', visible }`
 * objects while supporting semantic variants ('success'|'warning'|'error'|'info') and close actions.
 *
 * @param {Object} props
 * @param {{
 *   message: string,
 *   type?: 'green'|'yellow'|'red'|'success'|'warning'|'error'|'info',
 *   visible?: boolean
 * }} [props.toast]
 * @param {string} [props.message]
 * @param {'green'|'yellow'|'red'|'success'|'warning'|'error'|'info'} [props.type]
 * @param {boolean} [props.visible]
 * @param {Function} [props.onClose]
 * @param {'bottom-right' | 'top-right'} [props.position='bottom-right']
 * @param {string} [props.className='']
 */
export function Toast({
  toast,
  message,
  type: propType,
  visible: propVisible,
  onClose,
  position = 'bottom-right',
  className = '',
  ...restProps
}) {
  const currentToast = toast || {
    message,
    type: propType,
    visible: propVisible,
  };

  if (!currentToast?.visible) return null;

  const type =
    typeof currentToast.type === 'string' && currentToast.type
      ? currentToast.type
      : 'info';

  const typeClass =
    styles[`toast-${type}`] ||
    (type === 'green' ? styles['toast-green'] : '') ||
    (type === 'yellow' ? styles['toast-yellow'] : '') ||
    (type === 'red' ? styles['toast-red'] : '') ||
    styles['toast-info'];

  const getIcon = () => {
    switch (type) {
      case 'green':
      case 'success':
        return '✓';
      case 'yellow':
      case 'warning':
        return '⚠';
      case 'red':
      case 'error':
        return '✕';
      default:
        return 'ℹ';
    }
  };

  const containerClasses = [
    styles.toastContainer,
    styles[`position-${position}`] || styles['position-bottom-right'],
  ].join(' ');

  const toastClasses = [styles.toast, typeClass, className].filter(Boolean).join(' ');

  return (
    <div className={containerClasses} role="region" aria-live="polite">
      <div className={toastClasses} role="alert" {...restProps}>
        <span className={styles.toastIcon} aria-hidden="true">
          {getIcon()}
        </span>

        <span className={styles.toastMessage}>{currentToast.message}</span>

        {onClose && (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Dismiss notification"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default Toast;
