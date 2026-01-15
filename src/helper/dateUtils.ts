/**
 * Formats a date string or Date object to MM/YYYY
 * @param date - Date string or Date object
 * @returns Formatted date string (MM/YYYY) or original value if invalid
 */
export const formatMonthYear = (date: string | Date | undefined | null): string => {
  if (!date) return "-";
  
  if (typeof date === 'string' && /^\d{4}-\d{2}$/.test(date)) {
      const [y, m] = date.split('-');
      return `${m}/${y}`;
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${month}/${year}`;
};

/**
 * Parses a MM/YYYY string into a Date object (first day of the month)
 * @param value - String in MM/YYYY format
 * @returns Date object or null if invalid
 */
export const parseMonthYear = (value: string): Date | null => {
  if (!value || !value.includes('/')) return null;
  
  const [month, year] = value.split('/').map(num => parseInt(num, 10));
  if (isNaN(month) || isNaN(year)) return null;
  if (month < 1 || month > 12) return null;
  
  // Set to first day of the month
  return new Date(year, month - 1, 1);
};

/**
 * Validates if a string is in MM/YYYY format
 * @param value - String to validate
 * @returns boolean
 */
export const isValidMonthYear = (value: string): boolean => {
  const regex = /^(0[1-9]|1[0-2])\/\d{4}$/;
  return regex.test(value);
};

/**
 * Auto-formats a string to MM/YYYY while typing
 * @param value - Input value
 * @returns Formatted value
 */
export const autoFormatMonthYear = (value: string): string => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, '');
  
  if (digits.length <= 2) {
    return digits;
  } else {
    return `${digits.slice(0, 2)}/${digits.slice(2, 6)}`;
  }
};
