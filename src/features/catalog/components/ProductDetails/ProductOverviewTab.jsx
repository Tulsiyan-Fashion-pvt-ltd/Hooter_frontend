import React from 'react';
import styles from '../../pages/ProductDetails.module.css';

/**
 * ProductOverviewTab — Product description with Read More/Less toggle (or textarea in edit mode),
 * and Channel Sync marketplace integration status.
 */
export default function ProductOverviewTab({
  product = {},
  formData = {},
  isEditing = false,
  errors = {},
  isDescExpanded = false,
  onToggleDesc,
  onInputChange,
}) {
  const productDesc = product.product_desc || product.description || '';
  const currentDescVal =
    formData.listing_attributes?.product_desc ??
    formData.listing_attributes?.description ??
    productDesc ??
    '';

  const descText = productDesc || 'No product description provided.';
  const LIMIT = 180;
  const isLong = descText.length > LIMIT;
  const displayedText = isLong && !isDescExpanded ? `${descText.slice(0, LIMIT)}...` : descText;

  return (
    <>
      <div className={styles.descriptionBox}>
        <h2 className={styles.descriptionTitle}>
          Product Description
          {isEditing && <span className={styles.requiredStar}>*</span>}
        </h2>

        {isEditing ? (
          <div className={styles.descInputWrap}>
            <textarea
              className={`${styles.editDescTextarea} ${
                errors.product_desc || errors.description ? styles.inputError : ''
              }`}
              rows={4}
              maxLength={5000}
              value={currentDescVal}
              onChange={(e) => {
                onInputChange('listing_attributes', 'product_desc', e.target.value);
                onInputChange('listing_attributes', 'description', e.target.value);
              }}
              placeholder="Enter product description *"
            />
            <div className={styles.descMetaRow}>
              <span className={styles.charCount}>
                {String(currentDescVal).length} / 5000
              </span>
              {(errors.product_desc || errors.description) && (
                <span className={styles.fieldErrorText}>
                  ⚠ {errors.product_desc || errors.description}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div>
            <p className={styles.descriptionText}>{displayedText}</p>
            {isLong && (
              <button
                type="button"
                className={styles.readMoreBtn}
                onClick={onToggleDesc}
              >
                {isDescExpanded ? 'Read Less' : 'Read More'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className={styles.bottomCardsGrid}>
        <div className={styles.cardSync}>
          <h3 className={styles.cardTitle}>
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            Channel Sync
          </h3>
          <p className={styles.syncDesc}>
            This product can be synced across your connected sales channels.
          </p>
          <div className={styles.syncGrid}>
            <div className={styles.syncItem}>
              <div
                className={styles.syncIconBox}
                style={{ backgroundColor: '#000', color: '#fff' }}
              >
                a
              </div>
              <span>Amazon</span>
              <span className={styles.syncStatusNot}>
                <span className={styles.dotGrey}></span> Not synced
              </span>
            </div>
            <div className={styles.syncItem}>
              <div
                className={styles.syncIconBox}
                style={{ backgroundColor: '#95bf47', color: '#fff' }}
              >
                s
              </div>
              <span>Shopify</span>
              <span className={styles.syncStatusNot}>
                <span className={styles.dotGrey}></span> Not synced
              </span>
            </div>
            <div className={styles.syncItem}>
              <div
                className={styles.syncIconBox}
                style={{ backgroundColor: '#ffc107', color: '#000' }}
              >
                f
              </div>
              <span>Flipkart</span>
              <span className={styles.syncStatusNot}>
                <span className={styles.dotGrey}></span> Not synced
              </span>
            </div>
            <div className={styles.syncItem}>
              <div
                className={styles.syncIconBox}
                style={{ backgroundColor: '#0d6efd', color: '#fff' }}
              >
                w
              </div>
              <span>Website</span>
              <span className={styles.syncStatusNot}>
                <span className={styles.dotGrey}></span> Not synced
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
