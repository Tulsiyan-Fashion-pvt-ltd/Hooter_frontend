import React from 'react';
import styles from '../../pages/ProductDetails.module.css';
import { Input } from '../../../../shared/design-system';

/**
 * ProductPricingTab — Commercial Summary showing current price, compared price,
 * purchasing cost, discount calculation, margins, brand, and vendor.
 */
export default function ProductPricingTab({
  product = {},
  formData = {},
  isEditing = false,
  errors = {},
  onInputChange,
}) {
  const price = formData.listing_attributes?.price ?? product.price;
  const comparedPrice = formData.listing_attributes?.compared_price ?? product.compared_price;
  const purchasingCost = formData.listing_attributes?.purchasing_cost ?? product.purchasing_cost;
  const brandName = formData.listing_attributes?.brand_name ?? product.brand_name;
  const vendor = formData.listing_attributes?.vendor ?? product.vendor;

  const currentPriceNum = price ? Number(price) : 0;
  const purchasingCostNum = purchasingCost ? Number(purchasingCost) : 0;
  const comparedPriceNum = comparedPrice ? Number(comparedPrice) : 0;

  const margin =
    currentPriceNum && purchasingCostNum
      ? currentPriceNum - purchasingCostNum
      : 0;
  const marginPercentage = currentPriceNum
    ? ((margin / currentPriceNum) * 100).toFixed(1)
    : 0;
  const discountPercent =
    comparedPriceNum && currentPriceNum && comparedPriceNum > currentPriceNum
      ? Math.round(((comparedPriceNum - currentPriceNum) / comparedPriceNum) * 100)
      : 0;

  return (
    <div className={styles.commercialSummary}>
      <h2 className={styles.sectionTitle}>Commercial Summary</h2>

      <div className={styles.pricingRow}>
        <div>
          <div className={styles.label}>
            Current Price <span className={styles.requiredStar}>*</span>
          </div>
          {isEditing ? (
            <div className={styles.currencyInputWrapContainer}>
              <div
                className={`${styles.currencyInputWrap} ${errors.price ? styles.inputErrorWrap : ''}`}
              >
                <span className={styles.currencySymbol}>₹</span>
                <input
                  type="number"
                  step="1.00"
                  className={styles.editInputPrice}
                  value={formData.listing_attributes?.price ?? product.price ?? '0.00'}
                  onChange={(e) =>
                    onInputChange('listing_attributes', 'price', e.target.value)
                  }
                  placeholder="0.00"
                />
              </div>
              {errors.price && (
                <div className={styles.fieldErrorText}>
                  ⚠ {errors.price}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.valueLarge}>
              ₹{price ? parseInt(price).toLocaleString('en-IN') : '-'}
            </div>
          )}
        </div>

        <div>
          <div className={styles.label}>
            Compared Price <span className={styles.requiredStar}>*</span>
          </div>
          {isEditing ? (
            <div className={styles.currencyInputWrapContainer}>
              <div
                className={`${styles.currencyInputWrap} ${errors.compared_price ? styles.inputErrorWrap : ''}`}
              >
                <span className={styles.currencySymbol}>₹</span>
                <input
                  type="number"
                  step="0.01"
                  className={styles.editInputCompared}
                  value={formData.listing_attributes?.compared_price ?? product.compared_price ?? '0.00'}
                  onChange={(e) =>
                    onInputChange('listing_attributes', 'compared_price', e.target.value)
                  }
                  placeholder="0.00"
                />
              </div>
              {errors.compared_price && (
                <div className={styles.fieldErrorText}>
                  ⚠ {errors.compared_price}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.valueStrikethrough}>
              ₹{comparedPrice ? parseInt(comparedPrice).toLocaleString('en-IN') : '-'}
            </div>
          )}
        </div>

        {discountPercent > 0 && (
          <div className={styles.discountBadge}>
            {discountPercent}% OFF
          </div>
        )}

        <div className={styles.divider}></div>

        <div>
          <div className={styles.label}>Purchasing Cost</div>
          {isEditing ? (
            <div className={styles.currencyInputWrapContainer}>
              <div
                className={`${styles.currencyInputWrap} ${errors.purchasing_cost ? styles.inputErrorWrap : ''}`}
              >
                <span className={styles.currencySymbol}>₹</span>
                <input
                  type="number"
                  step="0.01"
                  className={styles.editInputCompared}
                  value={formData.listing_attributes?.purchasing_cost ?? product.purchasing_cost ?? '0.00'}
                  onChange={(e) =>
                    onInputChange('listing_attributes', 'purchasing_cost', e.target.value)
                  }
                  placeholder="0.00"
                />
              </div>
              {errors.purchasing_cost && (
                <div className={styles.fieldErrorText}>
                  ⚠ {errors.purchasing_cost}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.valueMedium}>
              ₹{purchasingCost ? parseInt(purchasingCost).toLocaleString('en-IN') : '-'}
            </div>
          )}
        </div>

        <div className={styles.divider}></div>

        <div>
          <div className={styles.label}>Margin</div>
          <div className={styles.valueGreen}>
            ₹{parseInt(margin).toLocaleString('en-IN')} ({marginPercentage}%)
          </div>
        </div>
      </div>

      <div className={styles.attributesGrid}>
        <div>
          <div className={styles.label}>
            Brand <span className={styles.requiredStar}>*</span>
          </div>
          {isEditing ? (
            <div className={styles.editInputGroup}>
              <Input
                size="sm"
                type="text"
                value={formData.listing_attributes?.brand_name ?? product.brand_name ?? ''}
                maxLength={255}
                onChange={(e) =>
                  onInputChange('listing_attributes', 'brand_name', e.target.value)
                }
                placeholder="Brand name *"
                error={errors.brand_name}
              />
            </div>
          ) : (
            <div className={styles.value}>{brandName || '-'}</div>
          )}
        </div>

        <div>
          <div className={styles.label}>Vendor</div>
          {isEditing ? (
            <div className={styles.editInputGroup}>
              <Input
                size="sm"
                type="text"
                value={formData.listing_attributes?.vendor ?? product.vendor ?? ''}
                maxLength={255}
                onChange={(e) =>
                  onInputChange('listing_attributes', 'vendor', e.target.value)
                }
                placeholder="Vendor"
                error={errors.vendor}
              />
            </div>
          ) : (
            <div className={styles.value}>{vendor || '-'}</div>
          )}
        </div>
      </div>
    </div>
  );
}
