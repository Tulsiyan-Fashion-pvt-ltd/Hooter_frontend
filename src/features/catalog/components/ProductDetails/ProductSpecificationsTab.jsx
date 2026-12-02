import React from 'react';
import styles from '../../pages/ProductDetails.module.css';
import SpecRow from './SpecRow';
import { Input, Button } from '../../../../shared/design-system';

/**
 * ProductSpecificationsTab — Category specifications, listing information,
 * additional details, and custom user attributes.
 */
export default function ProductSpecificationsTab({
  product = {},
  formData = {},
  isEditing = false,
  errors = {},
  categoryAttributes = [],
  listingAttributes = [],
  customAttributes = [],
  attributesLoading = false,
  onInputChange,
  onAddCustomAttribute,
  onRemoveCustomAttribute,
  onCustomAttributeChange,
}) {
  const getUnit = (key) => {
    if (!key) return '';
    if (key.endsWith('_kg')) return 'kg';
    if (key.endsWith('_meters') || key.endsWith('_meter')) return 'm';
    if (key.endsWith('_cm')) return 'cm';
    if (key.endsWith('_mm')) return 'mm';
    if (key.endsWith('_in') || key.endsWith('_inches')) return 'in';
    return '';
  };

  const formatLabel = (str) =>
    str ? str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';

  let categoryItems = [];
  if (categoryAttributes.length > 0) {
    categoryItems = categoryAttributes
      .filter((attr) => attr.field && attr.field !== 'niche_id')
      .map((attr) => ({
        attType: 'category_attributes',
        label: attr.name || formatLabel(attr.field),
        fieldKey: attr.field,
        type:
          attr.type === 'decimal' ||
          attr.type === 'integer' ||
          attr.type === 'number'
            ? 'number'
            : 'text',
        unit: getUnit(attr.field),
        attrMeta: attr,
      }));
  }

  const headerOrSummaryKeys = new Set([
    'sku_id',
    'product_title',
    'product_desc',
    'description',
    'price',
    'compared_price',
    'purchasing_cost',
    'brand_name',
  ]);

  let listingItems = [];
  if (listingAttributes.length > 0) {
    listingItems = listingAttributes
      .filter((attr) => attr.field && !headerOrSummaryKeys.has(attr.field))
      .map((attr) => ({
        attType: 'listing_attributes',
        label: attr.name || formatLabel(attr.field),
        fieldKey: attr.field,
        type:
          attr.type === 'decimal' ||
          attr.type === 'integer' ||
          attr.type === 'number'
            ? 'number'
            : 'text',
        unit: getUnit(attr.field),
        attrMeta: attr,
      }));
  }

  const allKnownFieldKeys = new Set([
    ...headerOrSummaryKeys,
    ...categoryItems.map((i) => i.fieldKey),
    ...listingItems.map((i) => i.fieldKey),
    'discount',
    'category_id',
    'type_id',
    'type',
    'type_name',
    'product_type',
    'category_name',
    'id',
    'usku_id',
    'status',
    'color',
    'collection_id',
    'vendor',
    'created_at',
    'updated_at',
    'image_urls',
    'image_url',
    'images',
    'vertical',
    'channel_sync',
    'stock_status',
    'availability',
    'count',
    'catalog_list',
    'catalog-list',
    'listing_attributes',
    'category_attributes',
  ]);

  const extraItems = Object.keys(product)
    .filter(
      (key) =>
        !allKnownFieldKeys.has(key) &&
        typeof product[key] !== 'object'
    )
    .map((key) => ({
      label: formatLabel(key),
      fieldKey: key,
      type: typeof product[key] === 'number' ? 'number' : 'text',
      unit: getUnit(key),
      attrMeta: null,
    }));

  const chunkIntoCols = (list, numCols = 3) => {
    const cols = Array.from({ length: numCols }, () => []);
    list.forEach((item, index) => {
      cols[index % numCols].push(item);
    });
    return cols;
  };

  const renderedCategoryCols = chunkIntoCols(categoryItems, 3);
  const renderedListingCols = chunkIntoCols(listingItems, 3);
  const renderedExtraCols = chunkIntoCols(extraItems, 3);

  return (
    <>
      <div className={styles.specsBox}>
        <h2 className={styles.sectionTitle}>
          {categoryAttributes.length > 0
            ? 'Category Specifications'
            : 'Product Specifications'}
        </h2>
        <p className={styles.sectionSubhead}>
          {categoryAttributes.length > 0
            ? 'Category-specific attributes for this product type'
            : 'Specifications and technical details'}
        </p>

        {attributesLoading && (
          <div className={styles.attributesLoading}>
            <span className={styles.buttonSpinner}></span>
            Loading category attributes & descriptions...
          </div>
        )}

        <div className={styles.specsGrid}>
          {renderedCategoryCols.map((colItems, colIdx) => (
            <div className={styles.specsCol} key={`cat-col-${colIdx}`}>
              {colItems.map((item) => (
                <SpecRow
                  key={item.fieldKey}
                  label={item.label}
                  fieldKey={item.fieldKey}
                  type={item.type}
                  unit={item.unit}
                  attType={item.attType}
                  attrMeta={item.attrMeta}
                  isEditing={isEditing}
                  formData={formData}
                  product={product}
                  errors={errors}
                  onInputChange={onInputChange}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {listingItems.length > 0 && (
        <div className={styles.specsBox} style={{ marginTop: '24px' }}>
          <h2 className={styles.sectionTitle}>Listing Information</h2>
          <p className={styles.sectionSubhead}>
            Marketplace identifiers, packaging weights, and listing properties
          </p>

          <div className={styles.specsGrid}>
            {renderedListingCols.map((colItems, colIdx) => (
              <div className={styles.specsCol} key={`list-col-${colIdx}`}>
                {colItems.map((item) => (
                  <SpecRow
                    key={item.fieldKey}
                    label={item.label}
                    fieldKey={item.fieldKey}
                    type={item.type}
                    unit={item.unit}
                    attType={item.attType}
                    attrMeta={item.attrMeta}
                    isEditing={isEditing}
                    formData={formData}
                    product={product}
                    errors={errors}
                    onInputChange={onInputChange}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {(extraItems.length > 0 || isEditing) && (
        <div className={styles.specsBox} style={{ marginTop: '24px' }}>
          <h2 className={styles.sectionTitle}>Additional Details</h2>
          <p className={styles.sectionSubhead}>
            Custom and supplemental product specifications
          </p>

          {extraItems.length > 0 && (
            <div className={styles.specsGrid}>
              {renderedExtraCols.map((colItems, colIdx) => (
                <div className={styles.specsCol} key={`extra-col-${colIdx}`}>
                  {colItems.map((item) => (
                    <SpecRow
                      key={item.fieldKey}
                      label={item.label}
                      fieldKey={item.fieldKey}
                      type={item.type}
                      unit={item.unit}
                      attType={item.attType}
                      attrMeta={item.attrMeta}
                      isEditing={isEditing}
                      formData={formData}
                      product={product}
                      errors={errors}
                      onInputChange={onInputChange}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          {isEditing && (
            <>
              {customAttributes.length > 0 && (
                <div
                  className={styles.customAttrsContainer}
                  style={{ marginTop: extraItems.length > 0 ? '20px' : '0' }}
                >
                  {customAttributes.map((attr) => (
                    <div className={styles.customAttrRow} key={attr.id}>
                      <Input
                        size="sm"
                        type="text"
                        placeholder="Attribute name"
                        value={attr.name}
                        maxLength={100}
                        onChange={(e) =>
                          onCustomAttributeChange(attr.id, e.target.value)
                        }
                        className={styles.customAttrNameInput}
                      />

                      <div className={styles.customAttrValueWrap}>
                        <Input
                          size="sm"
                          fullWidth
                          type="text"
                          placeholder="Enter the attribute description"
                          value={formData.category_attributes?.[attr.field] ?? product.value ?? ''}
                          onChange={(e) =>
                            onInputChange(
                              'category_attributes',
                              attr.field,
                              e.target.value
                            )
                          }
                          className={styles.customAttrValueInput}
                        />

                        <Button
                          variant="danger-outline"
                          size="sm"
                          iconOnly
                          onClick={() => onRemoveCustomAttribute(attr.id)}
                          title="Remove attribute"
                          aria-label="Remove attribute"
                        >
                          ✕
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={onAddCustomAttribute}
                leftIcon={<span>+</span>}
              >
                Add Custom Attribute
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
}
