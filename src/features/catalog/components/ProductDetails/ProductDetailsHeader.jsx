import React from 'react';
import styles from '../../pages/ProductDetails.module.css';
import { Input, Button } from '../../../../shared/design-system';

/**
 * ProductDetailsHeader — Title, SKU, status badge, type badge, and edit/save action buttons.
 */
export default function ProductDetailsHeader({
  product = {},
  formData = {},
  isEditing = false,
  saving = false,
  errors = {},
  productTypeName = '',
  onInputChange,
  onStartEdit,
  onCancelEdit,
  onSave,
}) {
  const productTitle = product.product_title || 'Untitled Product';
  const prodSkuId = product.sku_id || '';
  const status = product.status || 'Pending';

  return (
    <div className={styles.header}>
      <div className={styles.titleSection}>
        <div className={styles.titleLeft}>
          {isEditing ? (
            <div className={styles.titleInputWrap}>
              <Input
                label="Product Title"
                required
                size="sm"
                type="text"
                value={formData.listing_attributes?.product_title ?? product.product_title ?? ''}
                maxLength={200}
                onChange={(e) =>
                  onInputChange('listing_attributes', 'product_title', e.target.value)
                }
                placeholder="Enter product title *"
                error={errors.product_title}
              />
            </div>
          ) : (
            <h1 className={styles.title}>
              {productTitle}
            </h1>
          )}

          {productTypeName && (
            <div className={styles.typeWrap}>
              {isEditing && (
                <span className={styles.headerFieldLabel}>Type</span>
              )}
              <span
                className={styles.typeBadge}
                title={`Type: ${productTypeName} (Non-editable)`}
              >
                {productTypeName}
              </span>
            </div>
          )}

          <div className={styles.statusWrap}>
            {isEditing && (
              <span className={styles.headerFieldLabel}>Status</span>
            )}
            <span className={styles.statusBadge}>{status}</span>
          </div>

          {isEditing ? (
            <div className={styles.skuInputWrap}>
              <Input
                label="SKU ID"
                required
                size="sm"
                type="text"
                value={formData.listing_attributes?.sku_id ?? product.sku_id ?? ''}
                maxLength={100}
                onChange={(e) => onInputChange('listing_attributes', 'sku_id', e.target.value)}
                placeholder="SKU ID *"
                title="SKU ID"
                error={errors.sku_id}
              />
            </div>
          ) : (
            <span className={styles.skuBadge}>{prodSkuId}</span>
          )}
        </div>

        <div className={styles.titleRight}>
          {isEditing ? (
            <>
              <Button
                variant="outline"
                size="md"
                onClick={onCancelEdit}
                disabled={saving}
                leftIcon={
                  <svg
                    width="14"
                    height="14"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                }
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={onSave}
                isLoading={saving}
                leftIcon={
                  <svg
                    width="14"
                    height="14"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                }
              >
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={onStartEdit}
              leftIcon={
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              }
            >
              Edit product
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
