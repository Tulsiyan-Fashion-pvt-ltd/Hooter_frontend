/**
 * Parses a formatted currency string (e.g. "₹8,396") into a numeric value for sorting.
 *
 * @param {string|number} value
 * @returns {number}
 */
export function parseCurrency(value) {
  return Number(String(value || "0").replace(/[^0-9.-]+/g, "")) || 0;
}

/**
 * Exports tabular data rows as a browser-downloaded CSV file.
 *
 * @param {string} filename - Downloaded CSV filename
 * @param {string[]} headers - Column header labels
 * @param {Array<Array<string|number>>} rows - Row values aligned to headers
 */
export function downloadCsv(filename, headers, rows) {
  const escapeCell = (cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((row) => row.map(escapeCell).join(","));
  const csvContent = [headers.map(escapeCell).join(","), ...lines].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
