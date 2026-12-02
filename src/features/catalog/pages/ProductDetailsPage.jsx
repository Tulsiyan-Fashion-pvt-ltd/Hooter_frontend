import { useState, useEffect, useContext, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { getProduct, updateProduct } from "../api/productService";
import {
  getProductImages,
  uploadProductImages,
  updateProductImages,
} from "../api/imageService";
import { getAttributeFields } from "../api/categoryService";
import { toSnakeCase, toNameCase } from "../textFormate";
import styles from "./ProductDetails.module.css";
import { toastContext } from "../../../app/providers/toastContext";
import {
  validateUpc,
  validateEan,
  validateGtin,
  validateHsn,
} from "../../../shared/utils/validation";

import ProductDetailsHeader from "../components/ProductDetails/ProductDetailsHeader";
import ProductMediaTab from "../components/ProductDetails/ProductMediaTab";
import ProductPricingTab from "../components/ProductDetails/ProductPricingTab";
import ProductOverviewTab from "../components/ProductDetails/ProductOverviewTab";
import ProductSpecificationsTab from "../components/ProductDetails/ProductSpecificationsTab";

export default function ProductDetailsPage() {
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Overview");
  const [images, setImages] = useState([]);
  const [selectedImageType, setSelectedImageType] = useState();
  const [_imagesLoading, setImagesLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(
    searchParams.get("edit") === "true",
  );
  const [saving, setSaving] = useState(false);
  const [newImageFiles, setNewImageFiles] = useState({});
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const [customAttributes, setCustomAttributes] = useState([]);
  const [listingAttributes, setListingAttributes] = useState([]);
  const [categoryAttributes, setCategoryAttributes] = useState([]);
  const [imageAttributes, setImageAttributes] = useState([]);
  const [attributeData, setAttributeData] = useState([]);
  const [_attributesLoading, setAttributesLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const thumbnailsRef = useRef(null);
  const showToast = useContext(toastContext);
  const uskuId = searchParams.get("usku-id") || searchParams.get("id");
  const typeId = searchParams.get("type") || searchParams.get("type-id");

  /**
   * Prevents the tab from closing accidentally with unsaved edits
   */
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (
        !isEditing ||
        (isEditing &&
          Object.keys(newImageFiles).length === 0 &&
          Object.keys(formData).length === 0)
      ) {
        return;
      }
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isEditing, formData, newImageFiles]);

  /**
   * Set the default selected image as the first image of the attribute
   */
  useEffect(() => {
    setSelectedImageType(imageAttributes[0]?.field);
  }, [imageAttributes]);

  /**
   * Fetch product data and images when uskuId is available
   */
  useEffect(() => {
    if (uskuId) {
      fetchProductDetails();
      fetchImages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uskuId]);

  useEffect(() => {
    listCustomImages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingAttributes, images]);

  /**
   * Fetch product attributes: listing_attributes, category_attributes, and image_attributes
   */
  const fetchAttributes = async (targetProduct) => {
    const activeTypeId =
      targetProduct?.type_id ||
      targetProduct?.category_id ||
      targetProduct?.type ||
      searchParams.get("type") ||
      searchParams.get("type-id") ||
      "";

    const vertical =
      targetProduct?.vertical !== undefined && targetProduct?.vertical !== null
        ? targetProduct.vertical
        : searchParams.get("vertical") || "";

    if (!activeTypeId) return;

    try {
      setAttributesLoading(true);
      const data = await getAttributeFields(activeTypeId, vertical);
      setAttributeData(data);
      if (data?.listing_attributes) {
        setListingAttributes(data.listing_attributes);
      }
      if (data?.category_attributes) {
        setCategoryAttributes(data.category_attributes);
      }
      if (data?.image_attributes) {
        setImageAttributes(data.image_attributes);
      }
    } catch (err) {
      console.warn("Failed to fetch attributes:", err);
    } finally {
      setAttributesLoading(false);
    }
  };

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const data = await getProduct(uskuId);
      if (data) {
        setProduct(data);
        fetchAttributes(data);
      }
    } catch (err) {
      console.error("Failed to fetch product:", err);
      setError("Failed to load product details.");
    } finally {
      setLoading(false);
    }
  };

  const fetchImages = async () => {
    if (!uskuId) return;
    try {
      setImagesLoading(true);
      let data = null;
      try {
        data = await getProductImages(uskuId);
      } catch (err) {
        showToast(err, "red");
      }
      setImages(data || []);
    } finally {
      setImagesLoading(false);
    }
  };

  /**
   * Add custom images to the imageAttributes
   */
  const listCustomImages = () => {
    setImageAttributes((prev) => {
      const customImages = [];
      const attributeFields = prev.map((attr) => attr.field);

      if (images && typeof images === "object") {
        Object.keys(images).forEach((key) => {
          if (!attributeFields.includes(key)) customImages.push(key);
        });
      }

      return [
        ...prev,
        ...customImages.map((image) => ({
          description: `Custom ${image} image`,
          field: image,
          handle: image,
          name: toNameCase(image),
          order: images[image]?.image_order || prev.length + 1,
          required: false,
        })),
      ];
    });
  };

  const addCustomAttribute = () => {
    setCustomAttributes((prev) => [
      ...prev,
      {
        id: `ca_${Date.now()}`,
        name: "",
        key: "custom",
        field: "",
        value: "",
      },
    ]);

    setFormData((prev) => ({
      ...prev,
      category_attributes: { ...prev.category_attributes, "": "" },
    }));
  };

  const handleCustomAttributeChange = (id, val) => {
    const raw = typeof val === "string" ? val : String(val ?? "");
    const pascalName = toNameCase(raw.slice(0, 100));
    const displayName = raw.endsWith(" ")
      ? raw.slice(0, 100)
      : pascalName || raw.slice(0, 100);
    const newField = toSnakeCase(raw.slice(0, 100));

    setCustomAttributes((prev) =>
      prev.map((attr) => {
        if (attr.id !== id) return attr;
        return {
          ...attr,
          name: displayName,
          field: newField,
        };
      })
    );

    setFormData((prev) => {
      let prevField = "";
      for (let i = 0; i < customAttributes.length; i++) {
        if (customAttributes[i].id === id) {
          prevField = customAttributes[i].field;
          break;
        }
      }

      const { [prevField]: prevValue, ...remainingAttributes } =
        prev.category_attributes ?? {};

      return {
        ...prev,
        category_attributes: {
          ...remainingAttributes,
          [newField]: prevValue,
        },
      };
    });
  };

  const removeCustomAttribute = (id) => {
    setCustomAttributes((prev) => prev.filter((attr) => attr.id !== id));
  };

  const formatFieldName = (key) =>
    key
      ? key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : "";

  /**
   * Validate the attribute data according to the given attribute meta data
   */
  const validateField = (key, value, attrMeta = null) => {
    const isRequired = Boolean(
      attrMeta?.required ||
        key === "sku_id" ||
        key === "product_title" ||
        key === "price" ||
        key === "compared_price" ||
        key === "brand_name"
    );

    const strVal =
      value !== undefined && value !== null ? String(value).trim() : "";

    if (isRequired && strVal === "") {
      const label = attrMeta?.name || formatFieldName(key);
      return `${label} is required.`;
    }

    if (strVal === "") {
      return null;
    }

    const maxLen =
      attrMeta?.max_length ||
      (key === "sku_id"
        ? 100
        : key === "product_title"
        ? 200
        : key === "product_desc" || key === "description"
        ? 5000
        : key === "brand_name" || key === "vendor"
        ? 255
        : key === "tags"
        ? 500
        : key === "upc"
        ? 12
        : key === "ean" || key === "isbn"
        ? 13
        : key === "gtin"
        ? 14
        : key === "hsn_code" || key === "hsn"
        ? 8
        : null);

    if (maxLen && strVal.length > maxLen) {
      const label = attrMeta?.name || formatFieldName(key);
      return `${label} cannot exceed ${maxLen} characters (currently ${strVal.length}).`;
    }

    const isNumeric =
      attrMeta?.type === "decimal" ||
      attrMeta?.type === "integer" ||
      attrMeta?.type === "number" ||
      [
        "price",
        "compared_price",
        "purchasing_cost",
        "net_weight_kg",
        "dead_weight_kg",
        "volumetric_weight_kg",
      ].includes(key);

    if (isNumeric) {
      const num = Number(strVal);
      const label = attrMeta?.name || formatFieldName(key);
      if (isNaN(num)) {
        return `${label} must be a valid number.`;
      }
      if (num < 0) {
        return `${label} cannot be negative.`;
      }
      if (attrMeta?.type === "integer" && !Number.isInteger(num)) {
        return `${label} must be a whole number (integer).`;
      }
      if ((key === "price" || key === "compared_price") && num <= 0) {
        return `${label} must be greater than 0.`;
      }
    }

    if (key === "upc" && !validateUpc(strVal)) {
      return "UPC must be up to 12 numeric digits.";
    }

    if (key === "ean" && !validateEan(strVal)) {
      return "EAN must be up to 13 numeric digits.";
    }

    if (key === "gtin" && !validateGtin(strVal)) {
      return "GTIN must be up to 14 numeric digits.";
    }

    if (key === "isbn" && !/^[\d-]{10,17}$/.test(strVal)) {
      return "ISBN must be a valid 10 or 13-digit code.";
    }

    if ((key === "hsn_code" || key === "hsn") && !validateHsn(strVal)) {
      return "HSN Code must be 2 to 8 numeric digits.";
    }

    return null;
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setErrors({});
    setNewImageFiles({});
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    if (attributeData?.image_attributes) {
      setImageAttributes(attributeData.image_attributes);
    }
    setFormData({});
    setCustomAttributes([]);
    setErrors({});
    setNewImageFiles({});
  };

  /**
   * Set form data to update product details for listing_attributes and category_attributes
   */
  const handleInputChange = (attType, key, value) => {
    setFormData((prev) => ({
      ...prev,
      [attType]: { ...prev[attType], [key]: value },
    }));

    const meta =
      categoryAttributes.find((a) => a.field === key) ||
      listingAttributes.find((a) => a.field === key);
    const err = validateField(key, value, meta);

    setErrors((prev) => {
      const next = { ...prev };
      if (err) {
        next[key] = err;
      } else {
        delete next[key];
        if (key === "product_desc") delete next.description;
        if (key === "description") delete next.product_desc;
        if (key === "hsn_code") delete next.hsn;
        if (key === "hsn") delete next.hsn_code;
      }
      return next;
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const imageType = selectedImageType;
    let imageOrder;

    if (!imageType) {
      showToast("Could not find the target image key", "red");
      return;
    }

    imageAttributes.forEach((attr) => {
      if (attr.field === imageType) imageOrder = attr.order;
    });

    setNewImageFiles((prev) => ({
      ...prev,
      [imageType]: { image: file, order: imageOrder },
    }));

    setImages((prev) => ({
      ...prev,
      [imageType]: {
        image_order: imageOrder,
        image_urls: {
          high_resol_webp: url,
          low_resol_webp: url,
          original: url,
          webp_card: url,
        },
      },
    }));

    showToast("Image updated. Click 'Save changes' to save.", "green");
  };

  const handleAddMoreImages = () => {
    setImageAttributes((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].field === "custom") {
        showToast("Rename custom Image key");
        return prev;
      }

      return [
        ...prev,
        {
          field: "custom",
          key: "custom",
          name: "Custom",
          order: prev.length + 1,
          required: false,
        },
      ];
    });

    thumbnailsRef.current?.scrollTo({
      top: thumbnailsRef.current?.scrollHeight,
      behavior: "smooth",
    });
  };

  const renameCustomImageKey = (key, newKey) => {
    const newField = toSnakeCase(newKey);
    const newName = toNameCase(newKey);

    setImageAttributes((prev) => {
      prev.forEach((attr) => {
        if (attr.field === key && attr.key === "custom") {
          attr.field = newField;
          attr.name = newName;
        }
      });
      return [...prev];
    });

    setNewImageFiles((prev) => {
      if (key in prev) {
        const prevValue = prev[key];
        const updated = { ...prev };
        delete updated[key];
        return { ...updated, [newField]: prevValue };
      }
      return prev;
    });
  };

  /**
   * Submit the data with product details and images
   */
  const handleSave = async () => {
    if (saving) return;

    const newErrors = {};

    if (listingAttributes.length > 0) {
      listingAttributes.forEach((attr) => {
        if (formData?.listing_attributes && attr.field in formData.listing_attributes) {
          const val = formData.listing_attributes[attr.field];
          const err = validateField(attr.field, val, attr);
          if (err) newErrors[attr.field] = err;
        }
      });
    }

    if (categoryAttributes.length > 0) {
      categoryAttributes.forEach((attr) => {
        if (formData?.category_attributes && attr.field in formData.category_attributes) {
          const val = formData.category_attributes[attr.field];
          const err = validateField(attr.field, val, attr);
          if (err) newErrors[attr.field] = err;
        }
      });
    }

    if (imageAttributes.length > 0) {
      const existingImageTypes = new Set(Object.keys(images || {}));
      const newUploadedTypes = new Set(
        Object.keys(newImageFiles).map((k) => k.toLowerCase())
      );

      const missingRequired = imageAttributes.filter((attr) => {
        if (!attr.required) return false;
        const attrKey = String(attr.type || attr.field || "").toLowerCase();
        return (
          !existingImageTypes.has(attrKey) &&
          !newUploadedTypes.has(attrKey) &&
          (!images || Object.keys(images).length === 0)
        );
      });

      if (missingRequired.length > 0) {
        const missingLabels = missingRequired
          .map((a) => a.name || formatFieldName(a.type || a.field))
          .join(", ");
        newErrors.images = `Required images missing: ${missingLabels}`;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstMsg = Object.values(newErrors)[0];
      showToast(firstMsg, "red");
      return;
    }

    setErrors({});

    try {
      setSaving(true);
      await updateProduct(uskuId, typeId, formData);

      if (Object.keys(newImageFiles).length > 0) {
        try {
          try {
            await updateProductImages(uskuId, newImageFiles);
          } catch (putErr) {
            console.warn("PUT /catalog/images failed, attempting POST fallback:", putErr);
            await uploadProductImages(uskuId, newImageFiles);
          }
        } catch (imgErr) {
          console.warn("Image upload warning:", imgErr);
        }
      }

      setProduct((prev) => {
        const newProduct = {};
        if (formData.listing_attributes) {
          Object.keys(formData.listing_attributes).forEach((key) => {
            newProduct[key] = formData.listing_attributes[key];
          });
        }
        if (formData.category_attributes) {
          Object.keys(formData.category_attributes).forEach((key) => {
            newProduct[key] = formData.category_attributes[key];
          });
        }
        return {
          ...prev,
          ...newProduct,
        };
      });

      setCustomAttributes([]);
      setNewImageFiles({});
      setIsEditing(false);
      showToast("Product details updated successfully!", "green");
    } catch (err) {
      console.error("Failed to update product:", err);
      showToast(err.message || "Failed to update product.", "red");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading product details...</div>;
  }

  if (error || !product) {
    return <div className={styles.error}>{error || "Product not found"}</div>;
  }

  const productTypeName =
    product.type_name ||
    product.product_type ||
    product.category_name ||
    product.type ||
    product.category ||
    searchParams.get("type-name") ||
    searchParams.get("type") ||
    "";

  return (
    <div className={styles.container}>
      <ProductDetailsHeader
        productTitle={product.product_title || product.title || ""}
        productTypeName={productTypeName}
        status={product.status || "Pending"}
        skuId={product.sku_id || uskuId || ""}
        isEditing={isEditing}
        saving={saving}
        errors={errors}
        formData={formData}
        onStartEdit={handleStartEdit}
        onCancelEdit={handleCancelEdit}
        onSave={handleSave}
        onInputChange={handleInputChange}
      />

      <div className={styles.content}>
        {(activeTab === "Overview" || activeTab === "Media" || activeTab === "Pricing") && (
          <div className={styles.topSection}>
            {(activeTab === "Overview" || activeTab === "Media") && (
              <ProductMediaTab
                imageAttributes={imageAttributes}
                images={images}
                selectedImageType={selectedImageType}
                onSelectImageType={setSelectedImageType}
                isEditing={isEditing}
                onImageUpload={handleImageUpload}
                onAddMoreImages={handleAddMoreImages}
                onRenameCustomKey={renameCustomImageKey}
                thumbnailsRef={thumbnailsRef}
                errors={errors}
              />
            )}

            {(activeTab === "Overview" || activeTab === "Pricing") && (
              <ProductPricingTab
                isEditing={isEditing}
                product={product}
                formData={formData}
                errors={errors}
                onInputChange={handleInputChange}
              />
            )}
          </div>
        )}

        <div className={styles.tabsContainer}>
          {["Overview", "Specifications", "Pricing", "Media"].map((tab) => (
            <button
              key={tab}
              className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Overview" && (
          <>
            <ProductOverviewTab
              product={product}
              isEditing={isEditing}
              formData={formData}
              errors={errors}
              onInputChange={handleInputChange}
              isDescExpanded={isDescExpanded}
              onToggleDescExpanded={() => setIsDescExpanded(!isDescExpanded)}
            />
            <ProductSpecificationsTab
              categoryAttributes={categoryAttributes}
              listingAttributes={listingAttributes}
              product={product}
              formData={formData}
              isEditing={isEditing}
              errors={errors}
              onInputChange={handleInputChange}
              customAttributes={customAttributes}
              onAddCustomAttribute={addCustomAttribute}
              onCustomAttributeChange={handleCustomAttributeChange}
              onRemoveCustomAttribute={removeCustomAttribute}
            />
          </>
        )}

        {activeTab === "Specifications" && (
          <ProductSpecificationsTab
            categoryAttributes={categoryAttributes}
            listingAttributes={listingAttributes}
            product={product}
            formData={formData}
            isEditing={isEditing}
            errors={errors}
            onInputChange={handleInputChange}
            customAttributes={customAttributes}
            onAddCustomAttribute={addCustomAttribute}
            onCustomAttributeChange={handleCustomAttributeChange}
            onRemoveCustomAttribute={removeCustomAttribute}
          />
        )}
      </div>
    </div>
  );
}
