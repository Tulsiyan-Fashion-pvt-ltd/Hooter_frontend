import React from 'react';
import styles from '../../pages/ProductDetails.module.css';
import { getFieldPlaceholder } from '../../fieldPlaceholders';
import { Input, Select } from '../../../../shared/design-system';

/**
 * SpecRow — Single specification row rendering in view or edit mode.
 * Supports text, number, dropdown, unit badges, tooltips, and validation errors.
 */
export default function SpecRow({
  label,
  fieldKey,
  type = 'text',
  unit = '',
  attType = null,
  attrMeta = null,
  isEditing = false,
  formData = {},
  product = {},
  errors = {},
  onInputChange,
}) {
  const meta = attrMeta;
  const isDropdown = Boolean(meta && (meta.type === 'dropdown' || Array.isArray(meta.options)));
  const options = isDropdown ? meta.options || [] : [];
  const isRequired = Boolean(meta?.required);
  const placeholder = meta
    ? getFieldPlaceholder(meta)
    : `Enter ${label.toLowerCase()}`;
  const description = meta?.description;
  const maxLength = meta?.max_length;
  const currentVal = formData[attType]?.[fieldKey] ?? product[fieldKey] ?? '';
  const hasError = Boolean(errors[fieldKey]);
  const isNumeric =
    meta?.type === 'decimal' ||
    meta?.type === 'integer' ||
    meta?.type === 'number' ||
    type === 'number';

  const isDisabled =
    fieldKey === 'type_name' ||
    fieldKey === 'product_type' ||
    fieldKey === 'type' ||
    fieldKey === 'category_name' ||
    fieldKey === 'type_id';

  return (
    <div
      className={`${styles.specRow} ${isEditing ? styles.specRowEditing : ''} ${hasError ? styles.specRowHasError : ''}`}
      key={fieldKey}
    >
      <span className={styles.specLabel}>
        <span className={styles.specLabelWrap}>
          {label}
          {isRequired && <span className={styles.requiredStar}>*</span>}
          {description && (
            <span className={styles.pillDescription}>
              ?
              <span className={styles.descriptionTooltip}>
                {description}
              </span>
            </span>
          )}
        </span>
      </span>

      {isEditing ? (
        <div className={styles.specEditContainer}>
          {isDropdown ? (
            <Select
              size="sm"
              fullWidth
              value={currentVal}
              onChange={(e) => onInputChange(attType, fieldKey, e.target.value)}
              required={isRequired}
              placeholder="Select..."
              options={options}
              error={hasError ? errors[fieldKey] : undefined}
            />
          ) : (
            <div className={styles.specInputWrap}>
              <Input
                size="sm"
                fullWidth
                type={isNumeric ? 'number' : 'text'}
                step={
                  meta?.type === 'integer'
                    ? '1'
                    : isNumeric
                      ? '0.01'
                      : undefined
                }
                maxLength={maxLength}
                required={isRequired}
                disabled={isDisabled}
                value={currentVal}
                onChange={(e) => onInputChange(attType, fieldKey, e.target.value)}
                placeholder={placeholder}
                suffixIcon={unit ? <span className={styles.unitBadge}>{unit}</span> : undefined}
                error={hasError ? errors[fieldKey] : undefined}
              />
            </div>
          )}
          {maxLength && !isNumeric && !isDropdown && (
            <div className={styles.charCount}>
              {String(currentVal).length} / {maxLength}
            </div>
          )}
        </div>
      ) : (
        <span className={styles.specValue}>
          {product[fieldKey] !== undefined &&
          product[fieldKey] !== null &&
          product[fieldKey] !== ''
            ? `${product[fieldKey]}${unit ? ` ${unit}` : ''}`
            : '-'}
        </span>
      )}
    </div>
  );
}
