/**
 * Date Utility Helpers
 * Centralized formatting and date manipulation methods.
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

export const parseMonthYear = (value: string): Date | null => {
  if (!value || !value.includes('/')) return null;
  
  const parts = value.split('/').map(num => parseInt(num.trim(), 10));
  if (parts.length !== 2) return null;
  
  const [month, yr] = parts;
  if (isNaN(month) || isNaN(yr)) return null;
  if (month < 1 || month > 12) return null;
  
  const year = yr < 100 ? 2000 + yr : yr;
  return new Date(year, month - 1, 1);
};

export const isValidMonthYear = (value: string): boolean => {
  const regex = /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/;
  return regex.test(value.trim());
};

export const autoFormatMonthYear = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  
  if (digits.length <= 2) {
    return digits;
  } else if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
  } else {
    const month = digits.slice(0, 2);
    const year = digits.slice(-2);
    return `${month}/${year}`;
  }
};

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

export const formatDate = (dateInput: string | Date | null | undefined): string => {
  if (!dateInput) return "N/A";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "N/A";
  
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  
  return `${day}-${month}-${year}`;
};

export const formatDateTime = (dateInput: string | Date | null | undefined): string => {
  if (!dateInput) return "N/A";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "N/A";

  const formattedDate = formatDate(date);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${formattedDate} ${hours}:${minutes}`;
};

export default {
  formatMonthYear,
  parseMonthYear,
  isValidMonthYear,
  autoFormatMonthYear,
  getFiscalYearBounds,
  formatDate,
  formatDateTime,
};
