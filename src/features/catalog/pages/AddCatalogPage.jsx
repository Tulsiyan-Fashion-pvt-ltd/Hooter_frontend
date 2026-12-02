import React, { Fragment, useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toastContext } from "../../../app/providers/toastContext";
import styles from "./add-catalog.module.css";
import useCatalogForm from "../hooks/useCatalogForm";
import CatalogSelector from "../components/CatalogSelector";
import camera from "../../../assets/icons/upload_photo.svg";
import { getFieldPlaceholder } from "../fieldPlaceholders";

/**
 * AddCatalogPage — Single catalog creation form.
 *
 * Step 1: User selects a product category via CatalogSelector.
 * Step 2: API-driven listing and category attribute fields are revealed.
 *         Users fill in fixed listing information, category attributes,
 *         optional custom attributes, and product images before submitting.
 */
export default function AddCatalogPage() {
  const imageContainerRef = useRef();
  const showToast = useContext(toastContext);

  const [imageLink, setImageLink] = useState({});

  const [salesChannels, setSalesChannels] = useState([
    { id: "flipkart", label: "Flipkart",  enabled: false },
    { id: "shopify",  label: "Shopify",   enabled: false },
    { id: "myntra",   label: "Myntra",    enabled: false },
    { id: "amazon",   label: "Amazon",    enabled: false },
  ]);

  const toggleChannel = (id) =>
    setSalesChannels((prev) =>
      prev.map((ch) => (ch.id === id ? { ...ch, enabled: !ch.enabled } : ch)),
    );

  const imageLinkRef = useRef({});

  /**
   * Drop-in replacement for setImageLink that keeps imageLinkRef in sync
   * immediately — before the next render — so that any in-flight fetch
   * can reliably detect stale results even within the same event loop tick.
   *
   * @param {((prev: Object) => Object) | Object} updater
   */
  const syncSetImageLink = (updater) => {
    setImageLink((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      imageLinkRef.current = next;
      return next;
    });
  };

  const {
    selectedType,
    handleTypeChange,
    fixedValues,
    handleFixedChange,
    listingAttributes,
    categoryAttributes,
    imageAttributes,
    addImageAttribute,
    changeImageCustomKey,
    removeImageAttribute,
    toSnakeCase,
    preview,
    setPreview,
    uploadImageData,
    dynamicValues,
    handleDynamicChange,
    submitting,
    categorySelectorError,
    success,
    handleSubmit,
    customAttributes,
    addCustomAttribute,
    handleCustomAttributeChange,
    removeCustomAttribute,
  } = useCatalogForm();

  const formatLabel = (str) =>
    str.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const hasAttributes =
    categoryAttributes.length > 0 || imageAttributes.length > 0;

  const noAttributes = selectedType && !hasAttributes

  const STEPS = [
    { label: "Select Category" },
    { label: "Add Product Details" },
  ];
  const totalSteps = STEPS.length;

  const activeStepIndex = hasAttributes ? 1 : 0;

  if (success) {
    return (
      <div className={styles.globalAddCatalogContainer}>
        <div className={styles.main}>
          <div className={styles.successBox}>
            <div className={styles.successEmoji}>✅</div>
            <h2 className={styles.successTitle}>Catalog Added Successfully!</h2>
            <p className={styles.successText}>Redirecting to dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  /**
   * Adds a new custom image slot to the image grid.
   *
   * The insertion order is based on the current number of rendered image cards,
   * ensuring new custom slots always appear at the end of the grid.
   */
  function addCustomCimageContainer() {
    const orderCount = imageContainerRef.current
      ? imageContainerRef.current.childElementCount
      : imageAttributes.length;

    addImageAttribute("Custom", {
      order: orderCount,
      custom: true,
    });
  }

  /**
   * Handles user typing a custom image attribute name (e.g. "Product Image").
   * Automatically converts the name to snake_case for the internal field/type
   * while keeping the formatted text in description. Migrates any entered image link.
   *
   * @param {Object} attr - Attribute object
   * @param {string} newName - User input
   */
  function handleCustomAttributeNameChange(attr, newName) {
    const oldField = attr.field;
    const newSnakeField = toSnakeCase(newName) || "custom";

    const isDuplicate = imageAttributes.some(
      (a) =>
        a.field === newSnakeField &&
        (a.id || a.field) !== (attr.id || attr.field),
    );

    if (isDuplicate) {
      showToast(
        "2 images can't have the same name — try a different one",
        "yellow",
      );
    }

    changeImageCustomKey(attr.id || oldField, newName);

    if (oldField !== newSnakeField && imageLink[oldField] !== undefined) {
      syncSetImageLink((prev) => {
        const copy = { ...prev, [newSnakeField]: prev[oldField] };
        delete copy[oldField];
        return copy;
      });
    }
  }

  function uploadImage(key, order) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (e) => {
      const file = e.target.files[0];

      if (file) {
        const imageUrl = URL.createObjectURL(file);
        setPreview((prev) => ({
          ...prev,
          [key]: { url: imageUrl, object: file },
        }));

        uploadImageData(key, file, order);

        showToast("Image uploaded successfully!", "green");
      }
    };

    input.click();
  }

  /**
   * removeImage — Clears the preview and image-link state for a single slot.
   * Called by the per-card ✕ Remove button.
   *
   * @param {string} key - The field key of the image slot to clear.
   */
  function removeImage(key) {
    setPreview((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });

    syncSetImageLink((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  /**
   * clearAllImages — Resets every image slot's preview and link state at once.
   * Called by the "Clear All" button visible when any image is uploaded.
   */
  function _clearAllImages() {
    setPreview({});
    syncSetImageLink({});
  }

  async function handleImageLink(key, link) {
    if (!link || !link.trim()) {
      syncSetImageLink((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      setPreview((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      return;
    }

    syncSetImageLink((prev) => ({ ...prev, [key]: link }));

    try {
      const response = await fetch(link);
      const image = await response.blob();

      if (imageLinkRef.current[key] !== link) return;

      if (!response.ok) {
        setPreview((prev) => ({
          ...prev,
          [key]: { url: "", object: null },
        }));
        showToast('Could not fetch the image', 'red')
        return;
      }

      if (image) {
        const imageUrl = URL.createObjectURL(image);
        setPreview((prev) => ({
          ...prev,
          [key]: { url: imageUrl, object: image },
        }));
      } else {
        setPreview((prev) => ({
          ...prev,
          [key]: { url: "", object: null },
        }));
      }
    } catch {
      if (imageLinkRef.current[key] !== link) return;
      setPreview((prev) => ({
        ...prev,
        [key]: { url: "", object: null },
      }));
    }
  }

  return (
    <div className={styles.globalAddCatalogContainer}>
      <div className={styles.step1Container}>
        <div className={styles.top}>
          <div className="header">
            <h1 className="main-heading">Add single catalog</h1>
            <p className="heading-message">Let&#39;s set up your catalog &mdash; Enter your catalog details</p>
          </div>

          <div className={styles.stepsRow}>
            <div className={styles.steps}>
              {STEPS.map((step, index) => {
                const isCompleted = index < activeStepIndex;
                const isActive    = index === activeStepIndex;
                return (
                  <React.Fragment key={step.label}>
                    {index > 0 && (
                      <span className={styles.stepConnector}>—</span>
                    )}
                    <div
                      className={`${styles.step} ${isActive ? styles.active : ""}`}
                    >
                      {isCompleted ? (
                        <span className={styles.check}>✔</span>
                      ) : (
                        <span>{index + 1}&nbsp;</span>
                      )}
                      {step.label}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            <Link to="#" className={styles.guidelineLink}>
              ⚠ Follow the field guidelines below to reduce quality-check rejections
            </Link>
          </div>

          <CatalogSelector onTypeSelect={handleTypeChange} />

          <p className={styles.mandatoryNotice}>
            Mandatory fields<span>*</span> are required before this SKU can be submitted for QC
          </p>
        </div>
      </div>

      {categorySelectorError && (
        <div id="error" className={styles.errorBanner}>
          ⚠ {categorySelectorError}
        </div>
      )}
      {noAttributes && (
        <div className={styles.noAttrWarning}>
          ⚠ This product type has no attributes configured yet. Please select
          a different product.
        </div>
      )}

      {hasAttributes && (
        <div className={styles.step2Container}>
          <div className={styles.after_top}>
            <div className={styles.left}>

              <div className={styles.panelHeader}>
                <h3 className={styles.sectionLabelTitle}>Product details</h3>
                <span className={styles.stepLabel}>
                  Step {activeStepIndex + 1} of {totalSteps}
                </span>
              </div>
              <hr className={styles.panelDivider} />

              <div className={styles["info-box"]}>
                <span className={styles.tick}>ℹ</span>
                <div className={styles.infoTextBlock}>
                  <strong className={styles.infoTitle}>Copy input details to all products</strong>
                  <p className={styles["info-text"]}>
                    Change specific fields per product — like color or fabric — after copying.
                  </p>
                </div>
              </div>

              <div className={styles.sectionLabel}>
                <span className={styles.sectionLabelTitle}>Listing Information</span>
                <span className={styles.sectionLabelSub}>Core fields required by every marketplace</span>
              </div>

              <div className={styles.listing}>
                {listingAttributes.map((attr) => {
                  const key = attr.field;
                  const label = attr.name || formatLabel(key);
                  const required = Boolean(attr.required);

                  return (
                    <Fragment key={key}>
                      <div className={styles.line}>
                        <span
                          className={`${styles.pill}`}
                        >
                          {label}
                          {required ? <span style={{ "color": "red" }}>*</span> : ""}
                          <span className={styles.pillDescription} style={{"anchorName": `--anchor-${attr.handle}`}}>?
                            <p className={styles.descriptionText} style={{"positionAnchor": `--anchor-${attr.handle}`}}>{attr.description}</p>
                          </span>
                        </span>

                        <input
                          placeholder={
                            key === "discount"
                              ? "Auto-calculated"
                              : getFieldPlaceholder(attr)
                          }
                          value={
                            fixedValues[key] ?? ""
                          }
                          onChange={(e) => handleFixedChange(key, e.target.value)}
                          disabled={key === "discount"}
                          maxLength={attr.max_length}
                          type={
                            attr.type === "decimal" | "integer" | "number" ? "number" : "text"
                          }
                        />

                        {attr.max_length && <p className={styles.pill_inputSizeLimit}>{fixedValues[key] ? fixedValues[key].length : 0}/{attr.max_length}</p>}
                      </div>

                      {attr.field === "compared_price" && 
                      <div className={styles.line} key={key}>
                        <span
                          className={`${styles.pill}`}
                        >
                          Discount
                        </span>

                        <input
                          placeholder="0.00%"
                          value={
                            (() => {
                              const cp = parseFloat(fixedValues["compared_price"]);
                              const p = parseFloat(fixedValues["price"]);
                              if (!cp || isNaN(cp) || isNaN(p)) return "";
                              const factor = Math.pow(10, 2);
                              const result =
                                Math.trunc(((cp - p) / cp) * 100 * factor) /
                                factor;
                              return `${result}%`;
                            })()
                          }
                          disabled="true"
                        />

                        {attr.max_length && <p className={styles.pill_inputSizeLimit}>{fixedValues[key] ? fixedValues[key].length : 0}/{attr.max_length}</p>}
                      </div>}
                    </Fragment>
                  );
                })}
              </div>

              <hr className={styles.sectionDivider} />

              <div className={styles.sectionLabel}>
                <span className={styles.sectionLabelTitle}>Product Information</span>
                <span className={styles.sectionLabelSub}>Category-specific fields for this product type</span>
              </div>
              <div className={styles.listing}>
                {categoryAttributes.map((attr) => {
                  if (attr.field === "niche_id") return null;

                  const isDropdown =
                    attr.type === "dropdown" || Array.isArray(attr.options);

                  const options = isDropdown ? attr.options || [] : [];

                  return (
                    <div className={styles.line} key={attr.field}>
                      <span
                        className={`${styles.pill} ${attr.required ? styles.required : ""
                          }`}
                      >
                        {attr.name || formatLabel(attr.field || "")}
                        {attr.required ? <span style={{"color": "red"}}>*</span> : ""}
                        <span className={styles.pillDescription} style={{"anchorName": `--anchor-${attr.handle}`}}>?
                          <p className={styles.descriptionText} style={{"positionAnchor": `--anchor-${attr.handle}`}}>{attr.description}</p>
                        </span>
                      </span>

                      {isDropdown ? (
                        <select
                          value={dynamicValues[attr.field] || ""}
                          onChange={(e) =>
                            handleDynamicChange(attr.field, e.target.value)
                          }
                          className={styles.select_field}
                        >
                          <option value="">Select...</option>

                          {options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          placeholder={getFieldPlaceholder(attr)}
                          value={dynamicValues[attr.field] || ""}
                          onChange={(e) =>
                            handleDynamicChange(attr.field, e.target.value)
                          }
                          required={attr.required ? true : false}
                          maxLength={attr.max_length}
                          type={
                            attr.type === "decimal" | "integer"| "number"? "number": "text"
                          }
                        />
                      )}

                      {attr.max_length && 
                        <p className={styles.pill_inputSizeLimit}>
                          {dynamicValues[attr.field]? dynamicValues[attr.field].length: 0}/{attr.max_length}
                        </p>
                      }
                    </div>
                  );
                })}
              </div>

              {customAttributes.length > 0 && (
                <>
                  <hr className={styles.sectionDivider} />

                  <h4 className={styles.sectionHeading}>Custom Attributes</h4>

                  <div className={styles.listing}>
                    {customAttributes.map((attr) => (
                      <div className={styles.line} key={attr.id}>
                        <span className={`${styles.pill} ${styles.pillCustom}`}>
                          <input
                            type="text"
                            placeholder="Attribute name"
                            value={attr.name}
                            maxLength={100}
                            onChange={(e) =>
                              handleCustomAttributeChange(
                                attr.id,
                                "name",
                                e.target.value,
                              )
                            }
                            className={styles.pill_input}
                          />
                        </span>

                        <div className={styles.lineInputGroup}>
                          <input
                            placeholder="Enter the attribute description"
                            value={attr.value || ""}
                            onChange={(e) =>
                              handleCustomAttributeChange(
                                attr.id,
                                "value",
                                e.target.value,
                              )
                            }
                          />

                          <button
                            type="button"
                            onClick={() => removeCustomAttribute(attr.id)}
                            title="Remove"
                            className={styles.removeAttrBtn}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <button
                onClick={addCustomAttribute}
                className={styles.addCustomAttrBtn}
              >
                <span className={styles.addBtnIcon}>+</span>
                Add Custom Attribute
              </button>

              <hr className={styles.actionsDivider} />

              <div className={styles.buttons}>
                <button className={`draft-bttn`}>Save as draft</button>

                <button
                  className={`${styles.uploadBttn} submit-bttn`}
                  onClick={() => {
                    handleSubmit(showToast);
                  }}
                  disabled={submitting}
                >
                  {submitting ? "Uploading ....." : <>Upload listing</>}
                </button>
              </div>
            </div>

            <div className={styles.right}>
              <div className={styles.card1}>

                <div className={styles.sectionLabel}>
                  <span className={styles.sectionLabelTitle}>Product images</span>
                </div>
                <hr className={styles.panelDivider} />

                <div className={styles["image-grid"]} ref={imageContainerRef}>
                  {imageAttributes.map((attr) => {
                    const isRequired = attr.required;
                    const isCustom = attr.custom;

                    const displayLabel =
                      attr.name
                      formatLabel(attr.type || attr.field || "");

                    return (
                      <div
                        key={attr.id || attr.field}
                        className={styles.imageCardContainer}
                        style={{ order: `${attr.order}` }}
                      >
                        {isCustom ? (
                          <input
                            type="text"
                            className={styles.imageTypeTag}
                            placeholder="Image name"
                            value={
                              attr.description !== undefined
                                ? attr.description
                                : attr.name || ""
                            }
                            onChange={(e) =>
                              handleCustomAttributeNameChange(
                                attr,
                                e.target.value,
                              )
                            }
                            onBlur={(e) => {
                              const val = e.target.value.trim();

                              if (!val || val.toLowerCase() === "custom") {
                                showToast(
                                  'Give your custom image a name — "Custom" is just a placeholder',
                                  "yellow",
                                );
                                return;
                              }

                              const newSnakeField = toSnakeCase(val);
                              const isDuplicate = imageAttributes.some(
                                (a) =>
                                  a.field === newSnakeField &&
                                  (a.id || a.field) !== (attr.id || attr.field),
                              );
                              if (isDuplicate) {
                                showToast(
                                  "Another image already uses this name — choose a different one",
                                  "yellow",
                                );
                              }
                            }}
                          />
                        ) : (
                          <div className={styles.imageTypeTag}>
                            {displayLabel}
                            {isRequired ? " *" : ""}
                          </div>
                        )}

                        <div
                          className={`${styles["img-box"]} ${styles.imgBoxPadded}`}
                        >
                          <div
                            className={styles.circle}
                            onClick={() => {
                              uploadImage(attr.field, attr.order);
                            }}
                          >
                            <img
                              src={
                                preview[attr.field]?.url
                                  ? preview[attr.field]["url"]
                                  : camera
                              }
                              alt={
                                preview[attr.field]?.url ? "Preview" : "Upload"
                              }
                              className={
                                preview[attr.field]?.url
                                  ? styles.circleImgPreview
                                  : styles.circleImg
                              }
                            />
                          </div>

                        </div>

                        <p
                          className={`${styles.imageCardRequired} ${
                            isRequired
                              ? styles.imageCardRequiredBadge
                              : styles.imageCardOptionalBadge
                          }`}
                        >
                          {isRequired ? (
                            <><span className={styles.imageRequiredStar}>*</span> Required</>
                          ) : (
                            "Optional"
                          )}
                        </p>

                        {preview[attr.field]?.url && (
                          <button
                            type="button"
                            className={styles.removeImageBtn}
                            onClick={() =>
                              isCustom
                                ? removeImageAttribute(attr.id || attr.field)
                                : removeImage(attr.field)
                            }
                            title="Remove image"
                          >
                            ✕ Remove
                          </button>
                        )}

                        <input
                          type="text"
                          placeholder="Paste image URL here"
                          className={styles.imageLink}
                          value={imageLink[attr.field] || ""}
                          onChange={(e) => {
                            handleImageLink(attr.field, e.target.value);
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className={styles.imageBtnRow}>
                  <button
                    className={`submit-bttn ${styles.addCustomImageBttn}`}
                    onClick={() => {
                      const hasUnnamedCustom = imageAttributes.some((attr) => {
                        if (!attr.custom) return false;
                        const name = (
                          attr.description ??
                          attr.name ??
                          ""
                        ).trim();
                        return !name || name.toLowerCase() === "custom";
                      });

                      if (hasUnnamedCustom) {
                        showToast(
                          'Rename your existing "Custom" image before adding another',
                          "yellow",
                        );
                        return;
                      }

                      const resolvedKeys = imageAttributes.map((a) =>
                        toSnakeCase(a.description ?? a.name ?? ""),
                      );
                      const hasDuplicateName = resolvedKeys.some(
                        (key, idx) => key && resolvedKeys.indexOf(key) !== idx,
                      );

                      if (hasDuplicateName) {
                        showToast(
                          "Please resolve duplicate image names before adding a new one — each image must have a unique name",
                          "yellow",
                        );
                        return;
                      }

                      addCustomCimageContainer();
                    }}
                  >
                    + Add More Images
                  </button>

                </div>
              </div>

              <div className={styles.card2}>

                <h3 className={styles.channelCardTitle}>Sales channels</h3>
                <hr className={styles.panelDivider} />

                <ul className={styles.channelList}>
                  {salesChannels.map((ch) => (
                    <li key={ch.id} className={styles.channelRow}>

                      <span className={styles.channelAvatar}>
                        {ch.label[0].toUpperCase()}
                      </span>

                      <span className={styles.channelName}>{ch.label}</span>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={ch.enabled}
                        onClick={() => toggleChannel(ch.id)}
                        className={`${styles.toggle} ${
                          ch.enabled ? styles.toggleOn : styles.toggleOff
                        }`}
                        aria-label={`${ch.enabled ? "Disable" : "Enable"} ${ch.label}`}
                      >
                        <span className={styles.toggleThumb} />
                      </button>
                    </li>
                  ))}
                </ul>

                <button type="button" className={styles.connectChannelBtn}>
                  + Connect a channel
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
