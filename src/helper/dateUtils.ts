/**
 * Formats a date string or Date object to MM/YY
 * @param date - Date string or Date object
 * @returns Formatted date string (MM/YY) or original value if invalid
 */
export const formatMonthYear = (date: string | Date | undefined | null): string => {
  if (!date) return "-";
  
  if (typeof date === 'string') {
    const trimmed = date.trim();
    if (/^\d{2}\/\d{2}$/.test(trimmed)) return trimmed;
    if (/^\d{4}-\d{2}$/.test(trimmed)) {
      const [y, m] = trimmed.split('-');
      return `${m}/${y.slice(-2)}`;
    }
    if (/^\d{2}\/\d{4}$/.test(trimmed)) {
      const [m, y] = trimmed.split('/');
      return `${m}/${y.slice(-2)}`;
    }
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear().toString().slice(-2);
  return `${month}/${year}`;
};

/**
 * Parses a MM/YY or MM/YYYY string into a Date object (first day of the month)
 * @param value - String in MM/YY or MM/YYYY format
 * @returns Date object or null if invalid
 */
export const parseMonthYear = (value: string): Date | null => {
  if (!value || !value.includes('/')) return null;
  
  const parts = value.split('/').map(num => parseInt(num.trim(), 10));
  if (parts.length !== 2) return null;
  
  const [month, yr] = parts;
  if (isNaN(month) || isNaN(yr)) return null;
  if (month < 1 || month > 12) return null;
  
  const year = yr < 100 ? 2000 + yr : yr;
  
  // Set to first day of the month
  return new Date(year, month - 1, 1);
};

/**
 * Validates if a string is in MM/YY or MM/YYYY format
 * @param value - String to validate
 * @returns boolean
 */
export const isValidMonthYear = (value: string): boolean => {
  const regex = /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/;
  return regex.test(value.trim());
};

/**
 * Auto-formats a string to MM/YY while typing
 * @param value - Input value
 * @returns Formatted value (MM/YY)
 */
export const autoFormatMonthYear = (value: string): string => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, '');
  
  if (digits.length <= 2) {
    return digits;
  } else if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
  } else {
    // If user pasted 6 digits (e.g. 052026), take last 2 digits of year -> MM/YY
    const month = digits.slice(0, 2);
    const year = digits.slice(-2);
    return `${month}/${year}`;
  }
};

/**
 * Calculates the min and max dates for the Indian Financial Year (April 1 to March 31) for a given date
 */
export const getFiscalYearBounds = (dateVal: string | Date | undefined | null) => {
  if (!dateVal) {
    const currentYear = new Date().getFullYear();
    return {
      minDate: `${currentYear}-04-01`,
      maxDate: `${currentYear + 1}-03-31`,
      fyLabel: `FY ${String(currentYear).slice(2)}-${String(currentYear + 1).slice(2)}`,
    };
  }

  const d = new Date(dateVal);
  if (isNaN(d.getTime())) {
    const currentYear = new Date().getFullYear();
    return {
      minDate: `${currentYear}-04-01`,
      maxDate: `${currentYear + 1}-03-31`,
      fyLabel: `FY ${String(currentYear).slice(2)}-${String(currentYear + 1).slice(2)}`,
    };
  }

  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;
  const fyLabel = `FY ${String(startYear).slice(2)}-${String(endYear).slice(2)}`;

  return {
    minDate: `${startYear}-04-01`,
    maxDate: `${endYear}-03-31`,
    fyLabel,
  };
};
