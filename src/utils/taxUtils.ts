/**
 * Tax Utility - High-precision GST engine for intra-state (CGST + SGST) vs inter-state (IGST) calculations.
 */

export const UP_PINCODE_PREFIXES = ["20", "21", "22", "23", "24", "25", "26", "27", "28"];

export interface EntityLocation {
  gstin?: string;
  pincode?: string | number;
  state?: string;
}

export interface GSTBreakdown {
  taxableAmount: number;
  gstPercent: number;
  gstAmount: number;
  cgstPercent: number;
  sgstPercent: number;
  igstPercent: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

/**
 * Rounds a number to 2 decimal places to prevent floating point math drift.
 */
export const roundCurrency = (num: number): number => {
  return Number((Math.round(Number(num || 0) * 100) / 100).toFixed(2));
};

/**
 * Determines whether a transaction is Intra-State (same state) or Inter-State (different state).
 * Supports GSTIN state prefix, Pincode prefix, and state name matching.
 */
export const isIntraStateTransaction = (
  params?: EntityLocation | string | number,
  homeStateCode: string = "09"
): boolean => {
  if (!params) return true;

  if (typeof params === "string" || typeof params === "number") {
    const pincodeStr = String(params).trim();
    if (!pincodeStr) return true;
    const prefix = pincodeStr.substring(0, 2);
    return UP_PINCODE_PREFIXES.includes(prefix);
  }

  const { gstin, pincode, state } = params;

  // 1. GSTIN 2-digit State Code
  if (gstin && typeof gstin === "string" && gstin.trim().length >= 2) {
    const targetCode = gstin.trim().substring(0, 2);
    if (/^\d{2}$/.test(targetCode)) {
      return targetCode === homeStateCode;
    }
  }

  // 2. Pincode prefix check
  if (pincode) {
    const pincodeStr = String(pincode).trim();
    if (pincodeStr.length >= 2) {
      const prefix = pincodeStr.substring(0, 2);
      return UP_PINCODE_PREFIXES.includes(prefix);
    }
  }

  // 3. State name check
  if (state && typeof state === "string") {
    const normalized = state.trim().toLowerCase();
    if (normalized.includes("uttar pradesh") || normalized === "up") {
      return true;
    }
  }

  return true;
};

/**
 * Calculates high-precision GST component breakdown for a line item or order total.
 */
export const calculateGSTBreakdown = (
  taxableAmount: number,
  gstPercent: number,
  isIntraState: boolean
): GSTBreakdown => {
  const baseAmount = roundCurrency(taxableAmount);
  const taxRate = Number(gstPercent) || 0;
  const totalGSTAmount = roundCurrency(baseAmount * (taxRate / 100));

  if (isIntraState) {
    const halfTaxRate = taxRate / 2;
    const halfTaxAmount = roundCurrency(totalGSTAmount / 2);

    return {
      taxableAmount: baseAmount,
      gstPercent: taxRate,
      gstAmount: totalGSTAmount,
      cgstPercent: halfTaxRate,
      sgstPercent: halfTaxRate,
      igstPercent: 0,
      cgstAmount: halfTaxAmount,
      sgstAmount: halfTaxAmount,
      igstAmount: 0,
      totalAmount: roundCurrency(baseAmount + totalGSTAmount),
    };
  } else {
    return {
      taxableAmount: baseAmount,
      gstPercent: taxRate,
      gstAmount: totalGSTAmount,
      cgstPercent: 0,
      sgstPercent: 0,
      igstPercent: taxRate,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: totalGSTAmount,
      totalAmount: roundCurrency(baseAmount + totalGSTAmount),
    };
  }
};
