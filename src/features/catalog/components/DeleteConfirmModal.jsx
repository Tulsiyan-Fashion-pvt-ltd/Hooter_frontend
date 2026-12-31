import React from "react";
import styles from "./DeleteConfirmModal.module.css";
import { Modal } from "../../../shared/design-system";

const WarningIcon = () => (
  <div className={styles.iconContainer}>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  </div>
);

export default function DeleteConfirmModal({
  isOpen,
  title,
  subtitle,
  warningNote,
  warningHighlight,
  confirmText = "Delete",
  cancelText = "Cancel",
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      size="sm"
      closeOnOverlayClick={!isLoading}
      closeOnEsc={!isLoading}
      showCloseButton={!isLoading}
      isLoading={isLoading}
      footerActions={
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={styles.confirmBtn}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : confirmText}
          </button>
        </div>
      }
    >
      <div className={styles.content}>
        <WarningIcon />
        
        <h3 className={styles.title}>{title}</h3>
        
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        {(warningNote || warningHighlight) && (
          <div className={styles.warningBox}>
            <p className={styles.warningText}>
              {warningHighlight && <strong>{warningHighlight} </strong>}
              {warningNote}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
