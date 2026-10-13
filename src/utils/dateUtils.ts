/**
 * Date Utility Helpers
 * Centralized formatting and date manipulation methods.
 */

export const formatMonthYear = (date: string | Date | undefined | null): string => {
  if (!date) return "-";
  
  if (typeof date === 'string') {
    const trimmed = date.trim();
    if (trimmed.toLowerCase().includes("month")) return trimmed;
    if (/^\d+$/.test(trimmed)) return `${trimmed} Months`;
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
  if (isNaN(d.getTime())) return typeof date === "string" ? date : "-";
  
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

export const extractShelfLifeMonths = (val: any): number | null => {
  if (!val) return null;
  if (typeof val === "number") return val > 0 && val < 240 ? val : null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    // If it's already MM/YY or MM/YYYY or YYYY-MM, it's a date format, not a relative month count
    if (/^\d{1,2}\/\d{2,4}$/.test(trimmed) || /^\d{4}-\d{2}/.test(trimmed)) {
      return null;
    }
    // Match "24 Months", "24 months", "24 M", "24"
    const match = trimmed.match(/^(\d+)\s*(?:months?|m)?$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      return num > 0 && num < 240 ? num : null;
    }
    // Match if it contains numbers followed by month(s)
    const generalMatch = trimmed.match(/(\d+)\s*months?/i);
    if (generalMatch) {
      const num = parseInt(generalMatch[1], 10);
      return num > 0 && num < 240 ? num : null;
    }
  }
  return null;
};

export const calculateExpiryFromMonths = (
  baseDate: string | Date | undefined | null,
  months: number,
): string => {
  if (!months || isNaN(months) || months <= 0) return "";

  // 1. If baseDate is in "MM/YY" or "MM/YYYY" format
  if (typeof baseDate === "string") {
    const trimmed = baseDate.trim();
    if (/^\d{2}\/\d{2}$/.test(trimmed)) {
      const [mStr, yStr] = trimmed.split("/");
      const m = parseInt(mStr, 10);
      const y = parseInt(yStr, 10);
      const fullYear = y < 100 ? 2000 + y : y;
      const totalMonths = (m - 1) + months;
      const newYear = fullYear + Math.floor(totalMonths / 12);
      const newMonth = (totalMonths % 12) + 1;
      return `${String(newMonth).padStart(2, "0")}/${String(newYear).slice(-2)}`;
    }
    if (/^\d{2}\/\d{4}$/.test(trimmed)) {
      const [mStr, yStr] = trimmed.split("/");
      const m = parseInt(mStr, 10);
      const fullYear = parseInt(yStr, 10);
      const totalMonths = (m - 1) + months;
      const newYear = fullYear + Math.floor(totalMonths / 12);
      const newMonth = (totalMonths % 12) + 1;
      return `${String(newMonth).padStart(2, "0")}/${String(newYear).slice(-2)}`;
    }
    if (/^\d{4}-\d{2}$/.test(trimmed)) {
      const [yStr, mStr] = trimmed.split("-");
      const m = parseInt(mStr, 10);
      const fullYear = parseInt(yStr, 10);
      const totalMonths = (m - 1) + months;
      const newYear = fullYear + Math.floor(totalMonths / 12);
      const newMonth = (totalMonths % 12) + 1;
      return `${String(newMonth).padStart(2, "0")}/${String(newYear).slice(-2)}`;
    }
  }

  // 2. Parse as Date object or ISO string, fallback to current date
  let d = baseDate ? new Date(baseDate) : new Date();
  if (isNaN(d.getTime())) {
    d = new Date();
  }

  const m = d.getMonth() + 1;
  const fullYear = d.getFullYear();
  const totalMonths = (m - 1) + months;
  const newYear = fullYear + Math.floor(totalMonths / 12);
  const newMonth = (totalMonths % 12) + 1;
  return `${String(newMonth).padStart(2, "0")}/${String(newYear).slice(-2)}`;
};

export const formatExpiryInMonths = (
  expiry: string | Date | undefined | null,
  mfgDate?: string | Date | undefined | null,
): string => {
  if (!expiry) return "";

  if (typeof expiry === "string") {
    const trimmed = expiry.trim();
    if (trimmed.toLowerCase().includes("month")) {
      const match = trimmed.match(/^(\d+)\s*months?$/i);
      if (match) return `${match[1]} Months`;
      return trimmed;
    }
    if (/^\d+$/.test(trimmed)) {
      return `${trimmed} Months`;
    }
  }

  // If expiry is a date like "2028-02", "2028-02-01", "02/28", ISO string, or Date object:
  // Convert it to months difference!
  let expYear = 0;
  let expMonth = 0;

  if (typeof expiry === "string") {
    const trimmed = expiry.trim();
    if (/^\d{4}-\d{2}/.test(trimmed)) {
      const [y, m] = trimmed.split("-").map(Number);
      expYear = y;
      expMonth = m;
    } else if (/^\d{2}\/\d{2}$/.test(trimmed)) {
      const [m, y] = trimmed.split("/").map(Number);
      expYear = y < 100 ? 2000 + y : y;
      expMonth = m;
    } else if (/^\d{2}\/\d{4}$/.test(trimmed)) {
      const [m, y] = trimmed.split("/").map(Number);
      expYear = y;
      expMonth = m;
    } else {
      const d = new Date(expiry);
      if (!isNaN(d.getTime())) {
        expYear = d.getFullYear();
        expMonth = d.getMonth() + 1;
      }
    }
  } else if (expiry instanceof Date && !isNaN(expiry.getTime())) {
    expYear = expiry.getFullYear();
    expMonth = expiry.getMonth() + 1;
  }

  if (expYear && expMonth) {
    let baseYear = 0;
    let baseMonth = 0;

    if (mfgDate) {
      if (typeof mfgDate === "string") {
        const trimmedMfg = mfgDate.trim();
        if (/^\d{4}-\d{2}/.test(trimmedMfg)) {
          const [y, m] = trimmedMfg.split("-").map(Number);
          baseYear = y;
          baseMonth = m;
        } else if (/^\d{2}\/\d{2}$/.test(trimmedMfg)) {
          const [m, y] = trimmedMfg.split("/").map(Number);
          baseYear = y < 100 ? 2000 + y : y;
          baseMonth = m;
        } else if (/^\d{2}\/\d{4}$/.test(trimmedMfg)) {
          const [m, y] = trimmedMfg.split("/").map(Number);
          baseYear = y;
          baseMonth = m;
        } else {
          const d = new Date(mfgDate);
          if (!isNaN(d.getTime())) {
            baseYear = d.getFullYear();
            baseMonth = d.getMonth() + 1;
          }
        }
      } else if (mfgDate instanceof Date && !isNaN(mfgDate.getTime())) {
        baseYear = mfgDate.getFullYear();
        baseMonth = mfgDate.getMonth() + 1;
      }
    }

    if (!baseYear || !baseMonth) {
      const now = new Date();
      baseYear = now.getFullYear();
      baseMonth = now.getMonth() + 1;
    }

    const diffMonths = (expYear - baseYear) * 12 + (expMonth - baseMonth);
    if (diffMonths > 0) {
      return `${diffMonths} Months`;
    }
  }

  return typeof expiry === "string" ? expiry : "-";
};

export const formatExpiryInMMYY = (
  expiry: string | Date | undefined | null,
  mfgDate?: string | Date | undefined | null,
): string => {
  if (!expiry) return "";

  if (typeof expiry === "string") {
    const trimmed = expiry.trim();
    if (!trimmed || trimmed === "-") return "";

    // If already MM/YY (e.g. 02/28)
    if (/^\d{2}\/\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    // If MM/YYYY (e.g. 02/2028)
    if (/^\d{2}\/\d{4}$/.test(trimmed)) {
      const [m, y] = trimmed.split("/");
      return `${m}/${y.slice(-2)}`;
    }
    // If YYYY-MM (e.g. 2028-02)
    if (/^\d{4}-\d{2}/.test(trimmed)) {
      const [y, m] = trimmed.split("-");
      return `${m}/${y.slice(-2)}`;
    }
    // If "X Months" or digits
    const monthMatch = trimmed.match(/^(\d+)(?:\s*months?)?$/i);
    if (monthMatch) {
      const months = parseInt(monthMatch[1], 10);
      return calculateExpiryFromMonths(mfgDate || new Date(), months);
    }
    const matchAny = trimmed.match(/(\d+)\s*months?/i);
    if (matchAny) {
      const months = parseInt(matchAny[1], 10);
      return calculateExpiryFromMonths(mfgDate || new Date(), months);
    }
  }

  if (expiry instanceof Date && !isNaN(expiry.getTime())) {
    const m = (expiry.getMonth() + 1).toString().padStart(2, "0");
    const y = expiry.getFullYear().toString().slice(-2);
    return `${m}/${y}`;
  }

  const d = new Date(String(expiry));
  if (!isNaN(d.getTime())) {
    const m = (d.getMonth() + 1).toString().padStart(2, "0");
    const y = d.getFullYear().toString().slice(-2);
    return `${m}/${y}`;
  }

  return typeof expiry === "string" ? expiry : "";
};

export const getFiscalYearString = (dateVal: string | Date | undefined | null): string => {
  let month: number | undefined;
  let year: number | undefined;

  if (typeof dateVal === "string") {
    const clean = dateVal.trim().split("T")[0];
    const parts = clean.split(/[-/]/);
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        // YYYY-MM-DD
        year = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
      } else if (parts[2].length === 4) {
        // DD-MM-YYYY
        year = parseInt(parts[2], 10);
        month = parseInt(parts[1], 10) - 1;
      }
    }
  }

  if (year === undefined || isNaN(year) || month === undefined || isNaN(month)) {
    const d = dateVal ? new Date(dateVal) : new Date();
    if (!isNaN(d.getTime())) {
      month = d.getMonth();
      year = d.getFullYear();
    } else {
      const now = new Date();
      month = now.getMonth();
      year = now.getFullYear();
    }
  }

  const shortYear = year % 100;
  const pad2 = (n: number) => String(n).padStart(2, "0");
  if (month >= 3) {
    return `${pad2(shortYear)}-${pad2(shortYear + 1)}`;
  } else {
    return `${pad2(shortYear - 1)}-${pad2(shortYear)}`;
  }
};

export const isValidDateString = (val: any): boolean => {
  if (!val) return false;
  if (val instanceof Date) return !isNaN(val.getTime());
  if (typeof val !== "string") return false;
  const clean = val.trim().split("T")[0];
  const parts = clean.split(/[-/]/);
  if (parts.length !== 3) return false;
  let y = 0, m = 0, d = 0;
  if (parts[0].length === 4) {
    y = parseInt(parts[0], 10);
    m = parseInt(parts[1], 10);
    d = parseInt(parts[2], 10);
  } else if (parts[2].length === 4) {
    y = parseInt(parts[2], 10);
    m = parseInt(parts[1], 10);
    d = parseInt(parts[0], 10);
  } else {
    return false;
  }
  return !isNaN(y) && y >= 2000 && y <= 2100 && !isNaN(m) && m >= 1 && m <= 12 && !isNaN(d) && d >= 1 && d <= 31;
};

export const normalizeSellInvoiceNo = (val: string): string => {
  if (!val || typeof val !== "string") return val;
  const trimmed = val.trim();
  const parts = trimmed.split("/");
  if (parts.length >= 3) {
    const prefixParts = parts.slice(0, parts.length - 1).map((p) => p.toUpperCase());
    const seq = parts[parts.length - 1].trim();
    const num = parseInt(seq, 10);
    if (!isNaN(num)) {
      const paddedSeq = num.toString().padStart(Math.max(2, seq.length), "0");
      return `${prefixParts.join("/")}/${paddedSeq}`;
    }
  }
  return trimmed;
};

export const normalizePurchasePoNo = (val: string): string => {
  if (!val || typeof val !== "string") return val;
  const trimmed = val.trim();
  const parts = trimmed.split("/");
  if (parts.length >= 3) {
    const prefixParts = parts.slice(0, parts.length - 1).map((p) => p.toUpperCase());
    const seq = parts[parts.length - 1].trim();
    const num = parseInt(seq, 10);
    if (!isNaN(num)) {
      const paddedSeq = num.toString().padStart(Math.max(3, seq.length), "0");
      return `${prefixParts.join("/")}/${paddedSeq}`;
    }
  }
  return trimmed;
};

export const normalizePurchaseEntryNo = (val: string): string => {
  if (!val || typeof val !== "string") return val;
  const trimmed = val.trim();
  const parts = trimmed.split("/");
  if (parts.length >= 3) {
    const prefixParts = parts.slice(0, parts.length - 1).map((p) => p.toUpperCase());
    const seq = parts[parts.length - 1].trim();
    const num = parseInt(seq, 10);
    if (!isNaN(num)) {
      const paddedSeq = num.toString().padStart(Math.max(3, seq.length), "0");
      return `${prefixParts.join("/")}/${paddedSeq}`;
    }
  }
  return trimmed;
};

export const updateInvoiceNoFY = (invoiceNo: string, newDate: string | Date | null | undefined): string => {
  if (!invoiceNo || !newDate) return invoiceNo;
  const newFY = getFiscalYearString(newDate);
  if (!newFY) return invoiceNo;
  const parts = invoiceNo.trim().split("/");
  if (parts.length >= 3) {
    const fyIdx = parts.findIndex((p) => /^\d{2}-\d{2}$/.test(p.trim()));
    if (fyIdx !== -1) {
      if (parts[fyIdx].trim() !== newFY) {
        parts[fyIdx] = newFY;
        return parts.join("/");
      }
      return invoiceNo;
    }
    // Fallback: 2nd segment if 3 parts, or 2nd from right if 4+ parts
    const targetIdx = parts.length === 3 ? 1 : parts.length - 2;
    if (parts[targetIdx] !== newFY) {
      parts[targetIdx] = newFY;
      return parts.join("/");
    }
  }
  return invoiceNo;
};

export const updatePoNoFY = updateInvoiceNoFY;
export const updateEntryNoFY = updateInvoiceNoFY;

export default {
  formatMonthYear,
  parseMonthYear,
  isValidMonthYear,
  autoFormatMonthYear,
  getFiscalYearBounds,
  getFiscalYearString,
  isValidDateString,
  normalizeSellInvoiceNo,
  normalizePurchasePoNo,
  normalizePurchaseEntryNo,
  updateInvoiceNoFY,
  updatePoNoFY,
  updateEntryNoFY,
  formatDate,
  formatDateTime,
  extractShelfLifeMonths,
  calculateExpiryFromMonths,
  formatExpiryInMonths,
  formatExpiryInMMYY,
};
