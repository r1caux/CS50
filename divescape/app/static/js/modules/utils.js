// Utility functions for general use

/**
 * Returns a short month name (e.g., Jan, Feb).
 * @param {number} m - Month number (1-12)
 * @returns {string} Short month name
 */
export function monthNameShort(m) {
  return new Date(2000, m - 1, 1).toLocaleString('en', { month: 'short' });
}

/**
 * Debounce a function by ms milliseconds.
 * @param {Function} fn - Function to debounce
 * @param {number} ms - Milliseconds to wait
 * @returns {Function} Debounced function
 */
export function debounce(fn, ms = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Clamp a value between min and max.
 * @param {number} val - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Normalize a string for search/filtering.
 * Removes accents and non-alphanumeric characters.
 * @param {string} s - String to normalize
 * @returns {string} Normalized string
 */
export function norm(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '');
}

/**
 * Parse a CSV string into an array of ints.
 * @param {string} csv - CSV string
 * @returns {number[]} Array of integers
 */
export function parseCsvInts(csv)  { return (csv ? csv.split(',').map(x => parseInt(x,10)) : []); }
/**
 * Parse a CSV string into an array of floats.
 * @param {string} csv - CSV string
 * @returns {number[]} Array of floats
 */
export function parseCsvFloats(csv){ return (csv ? csv.split(',').map(x => parseFloat(x)) : []); }
/**
 * Parse a CSV string into an array of strings.
 * @param {string} csv - CSV string
 * @returns {string[]} Array of strings
 */
export function parseCsvStrings(csv){ return (csv ? csv.split(',') : []); }
