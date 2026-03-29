export const sampleWarehouse = {
  name: "Main Warehouse",
  address: "123 Medical Street, Mumbai, Maharashtra 200001",
  pincode: "200001",
  gstin: "27AAACW1234A1Z5",
  cin: "U12345MH2023PTC123456",
  dlNo1: "MH-MZ4-123456",
  dlNo2: "MH-MZ4-654321",
  contacts: [
    {
      name: "Warehouse Manager",
      phone: "9876543210",
      email: "manager@warehouse.com",
      isDefault: true,
    },
  ],
  isActive: true,
};

export const sampleSupplier = {
  name: "ABC Pharmaceuticals Ltd",
  gstin: "27AABCU9603R1ZM",
  cin: "L12345MH2023ABC123456",
  drugLicenseNo: "DL-MH-2023-001234",
  address: "Plot 45, Industrial Area, Pune, Maharashtra 411001",
  pincode: "411001",
  contactPersons: [
    {
      name: "Rajesh Kumar",
      phone: "9876543210",
      email: "rajesh@abcpharma.com",
    },
  ],
  isActive: true,
};

export const sampleCustomer = {
  name: "City General Hospital",
  gstin: "27AABCC1206D1Z0",
  panNo: "ABCDE1234F",
  drugLicenseNo: "DL-MH-2023-005678",
  address: "12, Hospital Road, Mumbai, Maharashtra 400012",
  pincode: "400012",
  contactPersons: [
    {
      name: "Dr. Anjali Gupta",
      phone: "9876543210",
      email: "anjali@cityhospital.com",
    },
  ],
  isActive: true,
};

export const sampleProduct = {
  brandName: "Paracetamol 500mg",
  specification: "Analgesic and Antipyretic",
  category: "Tablet",
  packingType: "Strip",
  composition: "Paracetamol 500mg",
  packSize: "10x10",
  gstPercent: 5,
  isActive: true,
};
