export interface PurchasePayload {
  purchaseOrderNumber: string;
  purchaseEntryNo?: string;
  paymentTerms?: string; // Added for PDF
  type: string;
  purchaseDate: Date;
  entryDate?: Date | string;
  deliveryDate?: Date | string;
  supplierId?: string;
  warehouseId?: string;
  supplierInfo: {
    _id?: string;
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    pincode: string;
    dlNo?: string;
    gstin: string;
    cin?: string;
  };
  deliveryInfo: {
    _id?: string;
    name: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address: string;
    pincode: string;
    dlNo1: string;
    dlNo2?: string;
    gstin?: string;
    cin: string;
  };
  items: {
    productId?: string;
    name: string;
    composition?: string; // Added
    category?: string;
    realCategory?: string; // Added for PDF
    hsnCode?: string; // Added
    specification?: string;
    packSize: string;
    quantity: number | string;
    caseLot: number | string;
    mrp: number | string;
    purchasePrice: number | string;
    gstRate?: number | string;
    gstAmount?: number | string;
    totalPrice: number | string;
    deliveryDate: string;
    isFromSearch?: boolean;
    batchNumber?: string;
    expiryDate?: string;
    itemCode?: string;
    manufacturingDate?: string;
    shelfLifeMonths?: number;
  }[];
  subtotal: number;
  finalAmount: number;
  grossAmount?: number;
  totalGST?: number;
  netAmount?: number;
  cylinderCharges?: {
    hsnCode: string;
    gstRate: number;
    rate: number;
    gstAmount: number;
    totalAmount: number;
  };
  paidAmount?: number;
  dueAmount?: number;
  status: string;
}
