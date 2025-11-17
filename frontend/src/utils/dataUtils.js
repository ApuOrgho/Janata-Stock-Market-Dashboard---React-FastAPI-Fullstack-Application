/**
 * Utility functions for data manipulation and formatting
 */

/**
 * Format date to YYYY-MM-DD format
 */
export const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

/**
 * Parse date string to Date object
 */
export const parseDate = (dateStr) => {
  return dateStr ? new Date(dateStr) : null;
};

/**
 * Format number to 2 decimal places
 */
export const formatPrice = (value) => {
  if (typeof value !== "number") return "0.00";
  return parseFloat(value).toFixed(2);
};

/**
 * Format large numbers with commas
 */
export const formatNumber = (value) => {
  if (typeof value !== "number") return "0";
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

/**
 * Sort array by property
 */
export const sortBy = (arr, prop, order = "asc") => {
  return [...arr].sort((a, b) => {
    const aVal = a[prop];
    const bVal = b[prop];

    if (aVal < bVal) return order === "asc" ? -1 : 1;
    if (aVal > bVal) return order === "asc" ? 1 : -1;
    return 0;
  });
};

/**
 * Filter array by search term across multiple fields
 */
export const filterBySearch = (arr, searchTerm, fields) => {
  if (!searchTerm) return arr;

  const term = searchTerm.toLowerCase();
  return arr.filter((item) =>
    fields.some((field) => String(item[field]).toLowerCase().includes(term))
  );
};

/**
 * Paginate array
 */
export const paginate = (arr, page, pageSize) => {
  const start = (page - 1) * pageSize;
  return arr.slice(start, start + pageSize);
};

/**
 * Calculate pagination info
 */
export const getPaginationInfo = (total, pageSize) => {
  return {
    total,
    pages: Math.ceil(total / pageSize),
  };
};

/**
 * Get unique values from array of objects
 */
export const getUniqueValues = (arr, prop) => {
  return [...new Set(arr.map((item) => item[prop]))].filter(Boolean);
};

/**
 * Calculate basic statistics
 */
export const calculateStats = (arr, prop) => {
  if (arr.length === 0) return null;

  const values = arr
    .map((item) => item[prop])
    .filter((v) => typeof v === "number");

  return {
    min: Math.min(...values),
    max: Math.max(...values),
    avg: values.reduce((a, b) => a + b, 0) / values.length,
    sum: values.reduce((a, b) => a + b, 0),
  };
};
