import React from 'react';
import camera from '../../../../assets/icons/upload_photo.svg';
import imageNA from '../../../../assets/icons/imagena.png';
import styles from '../../pages/ProductDetails.module.css';

/**
 * ProductMediaTab — Thumbnail strip, main image preview, image upload,
 * custom image slot renaming, and zoom dialog.
 */
export default function ProductMediaTab({
  images = {},
  imageAttributes = [],
  selectedImageType = '',
  isEditing = false,
  errors = {},
  productTitle = '',
  currentImage = null,
  thumbnailsRef = null,
  onSelectImageType,
  onImageUpload,
  onAddMoreImages,
  onRenameCustomImageKey,
}) {
  const currentPreview = images[selectedImageType]
    ? images[selectedImageType]?.image_urls?.webp_card
    : camera;

  if (imageAttributes.length === 0) {
    return (
      <div className={styles.gallery}>
        <div className={styles.noImagePlaceholder}>
          <img
            src={imageNA}
            alt="No image available"
            className={styles.placeholderImg}
          />
          <span className={styles.noImageText}>No image available</span>
          {isEditing && (
            <label
              className={styles.saveBtn}
              style={{
                fontSize: '12px',
                padding: '6px 14px',
                marginTop: '10px',
              }}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={onAddMoreImages}
              />
              <svg
                width="14"
                height="14"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              Upload Image
            </label>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.thumbnails} ref={thumbnailsRef}>
        {imageAttributes.map((attribute, idx) => {
          const imageURL = images[attribute.field]
            ? images[attribute.field]?.image_urls?.webp_card
            : camera;
          const isCustom = attribute.key === 'custom';

          return (
            <div
              key={attribute.id || idx}
              className={
                selectedImageType === attribute.field
                  ? styles.thumbWrapActive
                  : styles.thumbWrap
              }
              onClick={() => onSelectImageType(attribute.field)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSelectImageType(attribute.field);
                }
              }}
              title={
                attribute.handle
                  ? `View ${attribute.handle} image`
                  : `View image ${attribute.order}`
              }
            >
              {isCustom && isEditing ? (
                <input
                  type="text"
                  title="Change the image key"
                  value={attribute.name ?? 'Custom'}
                  onChange={(e) => onRenameCustomImageKey(attribute.field, e.target.value)}
                  className={styles.imageTab}
                  style={isCustom ? { border: '1px solid var(--second-color-50)' } : undefined}
                />
              ) : (
                <p className={styles.imageTab}>
                  {attribute.name || 'Custom'}
                  {attribute.required === true ? (
                    <span style={{ color: 'red' }}>*</span>
                  ) : (
                    ''
                  )}
                </p>
              )}
              <div className={styles.thumbnailPreviewContainer}>
                <img
                  src={imageURL}
                  alt={attribute.field || `Thumbnail ${idx + 1}`}
                  className={
                    images[attribute.field]
                      ? styles.imageThumbnailPreview
                      : styles.noImageCamera
                  }
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = imageNA;
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.mainImage}>
        <img
          src={currentPreview}
          alt={currentImage || productTitle}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = imageNA;
          }}
        />

        {isEditing && (
          <div className={styles.imageTypeBadge}>
            <span>{`Image ${selectedImageType}`}</span>
            {(() => {
              const matchedMeta = imageAttributes.find(
                (a) => a.field === selectedImageType
              );
              return matchedMeta?.required ? (
                <span className={styles.imageRequiredBadge}>Required</span>
              ) : (
                <span className={styles.imageOptionalBadge}>Optional</span>
              );
            })()}
          </div>
        )}

        {isEditing && (
          <div className={styles.galleryActions}>
            <label
              className={styles.galleryActionBtn}
              title="Upload replacement for this image"
            >
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={onImageUpload}
              />
              <svg
                width="14"
                height="14"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              Replace
            </label>

            <label
              className={`${styles.galleryActionBtn} ${styles.galleryActionBtnPrimary}`}
              title="Add more images to this product"
              onClick={onAddMoreImages}
            >
              <svg
                width="14"
                height="14"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Images
            </label>
          </div>
        )}

        {isEditing && errors.images && (
          <div className={styles.imageErrorBadge}>
            <span>⚠ {errors.images}</span>
          </div>
        )}

        {images[selectedImageType]?.image_urls && !isEditing && (
          <button
            type="button"
            className={styles.zoomIcon}
            title="Open full resolution image"
            onClick={() =>
              window.open(
                images[selectedImageType]?.image_urls.original,
                '_blank',
                'noopener,noreferrer'
              )
            }
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
