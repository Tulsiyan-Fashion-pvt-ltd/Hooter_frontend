/**
 * Text formatting utilities for catalog attribute keys and display names.
 */

export const toPascalCase = (str = '') => {
  return str
    .toString()
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
};

export const toSnakeCase = (str = '') => {
  return str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

export const toNameCase = (str = '') => {
  const text = str
    .toString()
    .replace(/[^a-zA-Z0-9\s]/g, '');

  return text.charAt(0).toUpperCase() + text.slice(1).toLocaleLowerCase();
};

export const toCamelCase = (pascalStr = '') => {
  if (!pascalStr) return '';
  return pascalStr.charAt(0).toLowerCase() + pascalStr.slice(1);
};
