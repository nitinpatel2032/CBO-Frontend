import { PDFViewer } from "@react-pdf/renderer";
import SellInvoiceCreditPDF from "./SellInvoiceCreditPDF";

const SellInvoicePDFPreview = () => {
    // Comprehensive dummy data matching the structure expected by SellInvoiceCreditPDF
    const dummyData = {
        sellOrderNumber: "MMH24-25/0001",
        sellDate: new Date().toISOString(),
        warehouseId: "dummy_warehouse_id",
        companyInfo: {
            name: "MANMED HEALTH PVT. LTD.",
            address: "H. No.A-29, Ground Floor, H-1 Block B, Sector-Pi/2, Alpha, Greater Noida, UP",
            gstin: "09ABCDE1234F1Z5",
            cin: "U12345UP2023PTC123456",
            dlNo1: "UP-GBN-20-123456",
            dlNo2: "UP-GBN-21-654321",
        },
        customerInfo: {
            name: "City General Hospital",
            address: "123, Hospital Road, Medical District, New Delhi - 110001",
            gstin: "07ABCDE1234F2Z5",
            panNo: "ABCDE1234F",
            phone: "9876543210",
            dlNo: "DL-2023-12345",
        },
        deliveryInfo: {
            address: "Warehouse No. 5, Logistics Park, Gurgaon"
        },
        items: [
            {
                name: "Paracetamol 500mg",
                category: "Tablet",
                packSize: "10x10",
                quantity: 100,
                mrp: 25.00,
                sellPrice: 15.00,
                gstRate: 12,
                gstAmount: 180.00,
                totalPrice: 1680.00,
                batchNumber: "B12345",
                manufacturingDate: "2024-01-01",
                expiryDate: "2026-01-01",
                hsn: "3004",
                itemCode: "ITM001"
            },
            {
                name: "Amoxicillin 500mg",
                category: "Capsule",
                packSize: "10x10",
                quantity: 50,
                mrp: 80.00,
                sellPrice: 50.00,
                gstRate: 18,
                gstAmount: 450.00,
                totalPrice: 2950.00,
                batchNumber: "B67890",
                manufacturingDate: "2024-02-01",
                expiryDate: "2025-08-01",
                hsn: "3004",
                itemCode: "ITM002"
            }
        ],
        subtotal: 4000.00,
        taxAmount: 630.00,
        finalAmount: 4630.00,
        paymentTerms: "Net 30 Days",
        status: "CONFIRMED", // Change to "CANCELLED" to test watermark
        eWayBillNo: "123456789012",
        lrNo: "LR-001",
        lrDate: new Date().toISOString(),
        noOfCases: "5",
        transportation: "Road",
        note: "Handle with care",
        selectedBanks: [
            {
                beneficiary: "Manmed Health Pvt Ltd",
                bankName: "HDFC Bank",
                accountNo: "50200012345678",
                ifsc: "HDFC0001234",
                branch: "Greater Noida"
            }
        ]
    };

    return (
        <div className="w-full h-screen">
            <PDFViewer width="100%" height="100%" className="border-none">
                <SellInvoiceCreditPDF data={dummyData} />
            </PDFViewer>
        </div>
    );
};

export default SellInvoicePDFPreview;
