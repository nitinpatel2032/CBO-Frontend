// PDF Item
export interface PDFPurchaseItem {
  // Product Info
  name: string;
  productCode?: string;
  hsnCode?: string;
  batchNumber?: string;
  itemCode?: string;
  deliveryDate?: string;
  manufacturingDate?: string;
  composition: string;
  specification: string;
  category: string;
  packSize: string;
  expiryDate?: string;

  // Pricing
  mrp: number;
  purchasePrice: number;
  quantity: number;
  caseLot: number;
  freeQuantity: number;

  // GST
  gstPercent: number;
  cgstPercent: number;
  sgstPercent: number;
  igstPercent: number;

  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  gstAmount: number;

  // Amounts
  taxableAmount: number;
  totalAmount: number;
}

// PDF Supplier Info
export interface PDFSupplierInfo {
  name: string;
  address: string;
  gstin: string;
  cin: string;
  dlNo: string;
  phone: string;
  email: string;
  contactPerson: string;
  pincode: string;
}

// PDF Delivery Info
export interface PDFDeliveryInfo {
  name: string;
  address: string;
  gstin: string;
  cin: string;
  dlNo1: string;
  dlNo2: string;
  phone: string;
  email: string;
  contactPerson: string;
  pincode: string;
  deliveryDate?: string;
}

// PDF Purchase Data
export interface PDFPurchaseData {
  supplierInfo: PDFSupplierInfo;
  deliveryInfo: PDFDeliveryInfo;

  purchaseOrderNumber: string;
  purchaseEntryNumber?: string;
  purchaseDate: string;
  entryDate?: string;
  paymentTerms: string;
  status: "PENDING" | "PARTIAL" | "COMPLETED" | "CANCELLED";

  finalAmount: number;
  grossAmount: number;
  totalGST: number;
  cylinderCharges?: {
    hsnCode: string;
    gstRate: number;
    rate: number;
    gstAmount: number;
    totalAmount: number;
  };

  deliveryDate?: string;

  items: PDFPurchaseItem[];
}
