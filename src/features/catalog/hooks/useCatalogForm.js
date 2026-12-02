import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAttributeFields } from '../api/categoryService';
import { createCatalog } from '../api/productService';
import { uploadProductImages } from '../api/imageService';
import { toPascalCase, toSnakeCase, toCamelCase } from '../textFormate';

/**
 * useCatalogForm — Custom hook managing the multi-step single-catalog creation workflow.
 *
 * Responsibilities:
 *   - Category selection state and dynamic attribute fetching
 *   - Fixed listing fields and category-specific dynamic fields
 *   - User-defined custom attributes (PascalCase label, camelCase key, trimmed string values)
 *   - Image attribute slots, ordering, previews, and custom image slots
 *   - Validation and submission to catalog & image APIs
 *
 * @returns {Object} Catalog form state and handlers
 */
export default function useCatalogForm() {
  const [selectedType, setSelectedType] = useState(null);

  const [fixedValues, setFixedValues] = useState({});
  const [dynamicValues, setDynamicValues] = useState({});

  const [listingAttributes, setListingAttributes] = useState([]);
  const [categoryAttributes, setCategoryAttributes] = useState([]);
  const [imageAttributes, setImageAttributes] = useState([]);

  const [images, setImages] = useState({});
  const [preview, setPreview] = useState({});

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [categorySelectorError, setCategorySelectorError] = useState('');
  const [success, setSuccess] = useState(false);

  const [customAttributes, setCustomAttributes] = useState([]);

  const navigate = useNavigate();

  /**
   * Loads product fields after the selector returns the final category ID
   * and its root vertical index for the attributes endpoint.
   */
  useEffect(() => {
    if (!selectedType) {
      setListingAttributes([]);
      setCategoryAttributes([]);
      setImageAttributes([]);
      setDynamicValues({});
      setCustomAttributes([]);
      return;
    }

    setCategorySelectorError('');
    const fetchAttributeFields = async () => {
      try {
        setLoading(true);
        const data = await getAttributeFields(selectedType.id, selectedType.vertical);

        setFixedValues({});
        setListingAttributes(data.listing_attributes || []);
        setCategoryAttributes(data.category_attributes || []);

        const fetchedImages = (data.image_attributes || []).map((attr, idx) => ({
          ...attr,
          id: attr.id || attr.type || attr.field || `img_fetched_${idx}`,
          field: attr.type || attr.field || `image_${idx}`,
          type: attr.type || attr.field || `image_${idx}`,
          description:
            attr.description ||
            attr.name ||
            (attr.type
              ? attr.type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
              : `Image ${idx + 1}`),
          name:
            attr.name ||
            (attr.type
              ? attr.type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
              : `Image ${idx + 1}`),
          required: Boolean(attr.required),
          order: attr.order !== undefined ? attr.order : idx,
          custom: false,
        }));

        if (fetchedImages.length === 0) {
          setImageAttributes([
            {
              id: `custom_${Date.now()}`,
              field: 'custom',
              type: 'custom',
              name: 'Custom',
              description: 'Custom',
              required: false,
              order: 0,
              custom: true,
            },
          ]);
        } else {
          setImageAttributes([
            ...fetchedImages,
            {
              id: `custom_default_${Date.now()}`,
              field: 'custom_optional',
              type: 'custom_optional',
              name: 'Optional',
              description: 'Optional',
              required: false,
              order: fetchedImages.length,
              custom: true,
            },
          ]);
        }

        setPreview({});
        setDynamicValues({});
      } catch (err) {
        console.error('Error fetching attribute fields:', err);
        setCategorySelectorError('Failed to load product attributes.');
      } finally {
        setLoading(false);
      }
    };

    fetchAttributeFields();
  }, [selectedType]);

  /**
   * Updates the selected product type. Triggers the attribute fetch effect.
   *
   * @param {{ id: string, vertical: number }} value - Selected type from CatalogSelector
   */
  const handleTypeChange = (value) => {
    setSelectedType(value);
  };

  /**
   * Updates a fixed listing field value.
   * Stores null for empty strings to keep the payload clean.
   *
   * @param {string} key   - Field key (e.g. "sku_id", "price")
   * @param {string} value - Raw input value
   */
  const handleFixedChange = (key, value) => {
    setFixedValues((prev) => ({
      ...prev,
      [key]: value === '' ? null : value,
    }));
  };

  /**
   * Updates a dynamic category attribute value.
   * Stores null for empty strings to keep the payload clean.
   *
   * @param {string} key   - Attribute field key
   * @param {string} value - Raw input value
   */
  const handleDynamicChange = (key, value) => {
    setDynamicValues((prev) => ({
      ...prev,
      [key]: value === '' ? null : value,
    }));
  };

  /**
   * Appends a new blank custom attribute row to the list.
   *
   * Each custom attribute row follows the standard catalog attribute specification:
   *   - `name`  : PascalCase display label entered by the user (max 100 chars).
   *   - `key`   : camelCase payload key auto-derived from the PascalCase name.
   *   - `value` : Attribute value typed by the user (no character limit).
   *
   * @returns {void}
   */
  const addCustomAttribute = () => {
    setCustomAttributes((prev) => [
      ...prev,
      {
        id: `ca_${Date.now()}`,
        name: '',
        key: '',
        value: '',
      },
    ]);
  };

  /**
   * Handles user updates for an individual custom attribute row.
   *
   * Architectural Design Notes:
   *   - Attribute Name: Auto-formats to PascalCase on every keystroke so the display
   *     label is always clean (e.g. "fabric care" -> "FabricCare"). Capped at 100 chars.
   *   - Payload Key: Derived in camelCase from the PascalCase name
   *     (e.g. "FabricCare" -> "fabricCare") for a clean, JS-idiomatic key.
   *   - Attribute Value: No character limit — users can enter any descriptive text.
   *
   * @param {string} id             - Unique identifier of the custom attribute row.
   * @param {'name' | 'value'} field - The field being updated.
   * @param {string} val             - Raw input value from the change event.
   * @returns {void}
   */
  const handleCustomAttributeChange = (id, field, val) => {
    setCustomAttributes((prev) =>
      prev.map((attr) => {
        if (attr.id !== id) return attr;

        if (field === 'name') {
          const raw = typeof val === 'string' ? val : String(val ?? '');
          const pascalName = toPascalCase(raw.slice(0, 100));

          const displayName = raw.endsWith(' ') ? raw.slice(0, 100) : (pascalName || raw.slice(0, 100));

          return {
            ...attr,
            name: displayName,
            key: toCamelCase(toPascalCase(raw.slice(0, 100))),
          };
        }

        if (field === 'value') {
          return {
            ...attr,
            value: typeof val === 'string' ? val : String(val ?? ''),
          };
        }

        return { ...attr, [field]: val };
      })
    );
  };

  /**
   * Removes a custom attribute row by its unique identifier.
   *
   * @param {string} id - Unique identifier of the custom attribute row.
   * @returns {void}
   */
  const removeCustomAttribute = (id) => {
    setCustomAttributes((prev) => prev.filter((attr) => attr.id !== id));
  };

  /**
   * Adds a new custom image attribute card to the form.
   *
   * @param {string} initialName - Display name (defaults to "Custom")
   * @param {Object} [extraProps={}] - Additional attribute properties (e.g. order)
   */
  const addImageAttribute = (initialName = 'Custom', extraProps = {}) => {
    const rawKey = toSnakeCase(initialName) || 'custom';
    const newId = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nextOrder =
      extraProps.order !== undefined ? extraProps.order : imageAttributes.length;

    setImageAttributes((prev) => [
      ...prev,
      {
        id: newId,
        field: rawKey,
        type: rawKey,
        name: initialName,
        description: initialName,
        required: false,
        order: nextOrder,
        custom: true,
        ...extraProps,
      },
    ]);
  };

  /**
   * Renames a custom image attribute, auto-converting user input to snake_case
   * for the backend image_type key while preserving user's typed name in description.
   * Migrates any existing uploaded file / preview to the new key.
   *
   * @param {string} idOrOldField - Attribute id or old field identifier
   * @param {string} newLabel - Raw label typed by user (e.g. "Product Image")
   */
  const changeImageCustomKey = (idOrOldField, newLabel) => {
    const newField = toSnakeCase(newLabel) || 'custom';

    setImageAttributes((prev) => {
      const isDuplicate = prev.some(
        (a) =>
          a.field === newField &&
          a.id !== idOrOldField &&
          a.field !== idOrOldField,
      );

      return prev.map((attr) => {
        if (attr.id !== idOrOldField && attr.field !== idOrOldField) return attr;

        const oldKey = attr.field;

        if (!isDuplicate && oldKey && oldKey !== newField) {
          setImages((prevImages) => {
            if (!prevImages[oldKey]) return prevImages;
            const copy = { ...prevImages, [newField]: prevImages[oldKey] };
            delete copy[oldKey];
            return copy;
          });
          setPreview((prevPreview) => {
            if (!prevPreview[oldKey]) return prevPreview;
            const copy = { ...prevPreview, [newField]: prevPreview[oldKey] };
            delete copy[oldKey];
            return copy;
          });
        }

        const displayName = newLabel.endsWith(' ')
          ? newLabel
          : (toPascalCase(newLabel) || newLabel);

        return {
          ...attr,
          field: isDuplicate ? oldKey : newField,
          type: isDuplicate ? oldKey : newField,
          name: displayName,
          description: displayName,
        };
      });
    });
  };

  /**
   * Removes a custom image attribute card and deletes any associated image file.
   *
   * @param {string} idOrField - Unique attribute ID or field key
   */
  const removeImageAttribute = (idOrField) => {
    setImageAttributes((prev) => {
      const target = prev.find((a) => a.id === idOrField || a.field === idOrField);
      if (target && target.field) {
        setImages((prevImages) => {
          const copy = { ...prevImages };
          delete copy[target.field];
          return copy;
        });
        setPreview((prevPreview) => {
          const copy = { ...prevPreview };
          delete copy[target.field];
          return copy;
        });
      }
      return prev.filter((a) => a.id !== idOrField && a.field !== idOrField);
    });
  };

  /**
   * Registers an uploaded image file against its attribute key and display order.
   * Called after the user selects a file via the image upload input.
   *
   * @param {string} key    - Attribute field key (e.g. "front_view")
   * @param {File}   object - The selected image File object
   * @param {number} order  - Display order for the image in the submission payload
   */
  const uploadImageData = (key, object, order) => {
    setImages((prev) => ({
      ...prev,
      [key]: { image: object, order },
    }));
  };

  /**
   * Validates the form and submits the catalog to the backend.
   *
   * Steps:
   *   1. Validates required fixed and category fields.
   *   2. Merges custom attributes into the category payload.
   *   3. Creates the catalog record via the API.
   *   4. Uploads any attached images.
   *   5. Marks the catalog as complete and redirects to /catalog.
   *
   * @param {Function} showToast - Toast notification trigger from context
   */
  const handleSubmit = async (showToast) => {
    try {
      setSubmitting(true);

      if (!selectedType) {
        showToast('Please select a product type', 'red');
        return;
      }

      for (const attr of listingAttributes) {
        const key = attr.field || attr.key;
        if (attr.required && !fixedValues[key]) {
          showToast(`Please fill in the ${attr.name || key} field`, 'red');
          return;
        }
      }

      for (const attr of categoryAttributes) {
        if (attr.required && !dynamicValues[attr.field]) {
          showToast(`Please fill in the ${attr.name || attr.field} field`, 'red');
          return;
        }
      }

      const listingAttributesPayload = { ...fixedValues };
      const categoryAttributesPayload = { ...dynamicValues };

      customAttributes.forEach(({ key, value }) => {
        const snakeKey = toSnakeCase(key);
        if (!snakeKey || value === undefined || value === '') return;
        categoryAttributesPayload[snakeKey] = String(value).trim();
      });

      let catalogResult;
      try {
        catalogResult = await createCatalog(
          selectedType.id,
          listingAttributesPayload,
          categoryAttributesPayload,
        );

        setFixedValues({});
        setDynamicValues({});
      } catch (err) {
        throw new Error(err.message || 'Failed to add catalog');
      }

      const uskuId = catalogResult.usku_id;

      if (Object.keys(images).length > 0) {
        try {
          await uploadProductImages(uskuId, images);
          setImages({});
          setPreview({});
        } catch {
          showToast('image upload failed', 'red');
          setTimeout(() => {
            navigate('/catalog');
          }, 5000);
          return;
        }
      }

      setSuccess(true);
      showToast('Product uploaded', 'green');
    } catch (err) {
      console.error('Submission error:', err);
      showToast(err.message || 'An error occurred while submitting', 'red');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    selectedType,
    handleTypeChange,

    fixedValues,
    handleFixedChange,

    listingAttributes,
    categoryAttributes,
    dynamicValues,
    handleDynamicChange,

    imageAttributes,
    addImageAttribute,
    changeImageCustomKey,
    removeImageAttribute,
    uploadImageData,
    preview,
    setPreview,

    customAttributes,
    addCustomAttribute,
    handleCustomAttributeChange,
    removeCustomAttribute,

    loading,
    submitting,
    categorySelectorError,
    success,
    handleSubmit,
  };
}
