/**
 * fieldPlaceholders.js
 *
 * Declarative, rule-based placeholder resolver for catalog form fields.
 */

const TYPE_RULES = [
  { match: /^(number|integer|int)$/i,          placeholder: 'e.g. 100'              },
  { match: /^(price|currency|amount|cost)$/i,  placeholder: 'e.g. 499.00'           },
  { match: /^(percentage|percent)$/i,          placeholder: 'e.g. 10'               },
  { match: /^(url|link|uri)$/i,                placeholder: 'e.g. https://...'      },
  { match: /^(date|datetime)$/i,               placeholder: 'e.g. DD-MM-YYYY'       },
  { match: /^(textarea|longtext|multiline)$/i, placeholder: 'Describe in detail...' },
  { match: /^(boolean|bool|toggle)$/i,         placeholder: 'e.g. true / false'     },
  { match: /^(email)$/i,                       placeholder: 'e.g. user@example.com' },
  { match: /^(phone|mobile|tel)$/i,            placeholder: 'e.g. +91 9876543210'   },
];

const FIELD_RULES = [
  { match: /\b(sku|sku_id|seller_sku)\b/i,             placeholder: 'e.g. SKU-001'               },
  { match: /\b(barcode|ean|isbn|upc|asin)\b/i,         placeholder: 'e.g. 012345678905'          },
  { match: /\b(hsn|hsn_code)\b/i,                      placeholder: 'e.g. 6109'                  },

  { match: /\b(title|product_name|product_title)\b/i,  placeholder: "e.g. Men's Cotton T-Shirt"  },
  { match: /\b(name|label)\b/i,                        placeholder: 'e.g. Classic White Shirt'   },
  { match: /\b(brand)\b/i,                             placeholder: 'e.g. Nike'                  },

  { match: /\b(compared_price|mrp|market_price)\b/i,  placeholder: 'e.g. 999.00'                },
  { match: /\b(price|cost|selling_price|amount)\b/i,  placeholder: 'e.g. 499.00'                },
  { match: /\b(gst|tax|vat|duty)\b/i,                 placeholder: 'e.g. 12'                    },

  { match: /\b(colou?r)\b/i,                           placeholder: 'e.g. Navy Blue'             },
  { match: /\b(size)\b/i,                              placeholder: 'e.g. M, L, XL'             },
  { match: /\b(weight)\b/i,                            placeholder: 'e.g. 250g'                  },
  { match: /\b(dimension|length|width|height)\b/i,    placeholder: 'e.g. 30 x 20 x 5 cm'       },
  { match: /\b(material|fabric|composition)\b/i,       placeholder: 'e.g. 100% Cotton'           },
  { match: /\b(pattern|style|design)\b/i,              placeholder: 'e.g. Striped'               },
  { match: /\b(finish|texture)\b/i,                   placeholder: 'e.g. Matte'                 },

  { match: /\b(quantity|stock|qty|inventory|units)\b/i, placeholder: 'e.g. 50'                  },

  { match: /\b(category|subcategory)\b/i,              placeholder: 'e.g. Apparel'               },
  { match: /\b(country|origin|made_in)\b/i,            placeholder: 'e.g. India'                 },
  { match: /\b(gender)\b/i,                            placeholder: 'e.g. Men / Women / Unisex'  },
  { match: /\b(age|age_group)\b/i,                     placeholder: 'e.g. Adults'                },

  { match: /\b(description|details|about|overview)\b/i, placeholder: 'Describe the product...'  },
  { match: /\b(tag|keyword|search_term)\b/i,           placeholder: 'e.g. cotton, summer, slim'  },
  { match: /\b(note|remark|comment)\b/i,               placeholder: 'Any additional notes...'   },
];

const FALLBACK = 'Type here...';

export function getFieldPlaceholder(attr = {}) {
  const type = (attr.type || '').toLowerCase().trim();
  const field = (attr.description || attr.key || '').toLowerCase().trim();

  for (const rule of TYPE_RULES) if (rule.match.test(type)) return rule.placeholder;
  for (const rule of FIELD_RULES) if (rule.match.test(field)) return rule.placeholder;

  return FALLBACK;
}

export default getFieldPlaceholder;
