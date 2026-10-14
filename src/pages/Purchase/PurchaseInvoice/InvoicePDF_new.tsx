import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import logo from "../../../logo/logo_light.png";
import { PurchasePayload } from "../../../types/purchase";
import numberToWords from "../../../helper/numToWords";

// Define styles to match the screenshot's grid/table look
const styles = StyleSheet.create({
  page: {
    fontSize: 9,
    fontFamily: "Helvetica",
    padding: 20,
    backgroundColor: "#fff",
  },
  // Main container border
  mainContainer: {
    border: "1px solid #000",
    height: "98%",
  },
  // Generic Row/Col
  row: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    alignItems: "stretch",
  },
  col: {
    borderRight: "1px solid #000",
    padding: 2,
  },
  lastCol: {
    borderRight: "none",
    padding: 2,
  },
  // Header Section
  headerSection: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    height: 80,
  },
  logoContainer: {
    width: "15%",
    justifyContent: "center",
    alignItems: "center",
    borderRight: "1px solid #000",
    padding: 5,
  },
  logo: {
    width: "100%",
    objectFit: "contain",
  },
  companyDetails: {
    width: "85%",
    padding: 5,
    justifyContent: "center",
  },
  companyName: {
    fontSize: 16,
    fontWeight: "bold", // Helvetica-Bold
    marginBottom: 4,
  },
  companyAddress: {
    fontSize: 8,
    marginBottom: 2,
  },
  // Info Grid Rows
  infoRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    minHeight: 15,
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 8,
    fontWeight: "bold",
  },
  infoValue: {
    fontSize: 8,
  },
  // Supplier Info
  supplierSection: {
    padding: 4,
    borderBottom: "1px solid #000",
  },
  sectionHeader: {
    fontSize: 9,
    fontWeight: "bold",
    marginBottom: 2,
    textDecoration: "underline",
  },
  // Table
  tableHeader: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    height: 15,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    alignItems: "stretch",
    minHeight: 30,
  },
  tableCell: {
    fontSize: 9,
    padding: 2,
    borderRight: "1px solid #000",
    textAlign: "center",
    justifyContent: "center",
    wrap: true,
  },
  tableCellLeft: {
    textAlign: "left",
  },
  // Footer
  footerSection: {
    padding: 4,
    borderBottom: "1px solid #000",
  },
  signatureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    height: 60,
    alignItems: "flex-end",
    padding: 10,
  },
  bold: {
    fontFamily: "Helvetica-Bold",
  },
});

// Column Widths (Total ~100%)
// S.No(3%), Brand(12%), Comp(12%), Spec(15%), Pack(6%), MRP(5%), Rate(5%), Qty(5%), Expiry(6%), Case(4%), Amt(7%), GST%(4%), GSTAmt(6%), Total(10%)
const colWidths = [
  "3%", // S.No
  "11%", // Brand Name
  "11%", // Composition
  "14%", // Specification
  "6%", // Pack Size
  "5%", // MRP
  "5%", // Rate
  "5%", // Qty
  "6%", // Expiry
  "5%", // Case Lot
  "7%", // Amount
  "4%", // Gst
  "8%", // GST Amt
  "10%", // Total Amount
];

const InvoicePDF = ({ data }: { data: PurchasePayload }) => {
  // Helper to format date
  const formatDate = (d: Date | string) => {
    if (!d) return "";
    if (typeof d === "string") {
      const trimmed = d.trim();
      if (trimmed.toLowerCase().includes("month")) return trimmed;
    }
    const parsed = new Date(d);
    if (isNaN(parsed.getTime())) return typeof d === "string" ? d : "";
    return parsed.toLocaleDateString("en-GB"); // DD/MM/YYYY
  };

  // Calculate totals
  const totalAmountBeforeTax = data.items.reduce(
    (acc, item) => acc + (Number(item.purchasePrice) || 0) * (Number(item.quantity) || 0),
    0
  );
  const totalGstAmount = data.items.reduce(
    (acc, item) => acc + (Number(item.gstAmount) || 0),
    0
  );
  const grandTotal = Number(data.finalAmount) || 0;

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.mainContainer}>
          {/* --- HEADER --- */}
          <View style={styles.headerSection}>
            <View style={styles.logoContainer}>
              <Image src={logo} style={styles.logo} />
              <Text style={{ fontSize: 8, marginTop: 2 }}>ManMed Health</Text>
            </View>
            <View style={styles.companyDetails}>
              <Text style={styles.companyName}>MANMED HEALTH PVT. LTD.</Text>
              <Text style={styles.companyAddress}>
                <Text style={styles.bold}>Registred Office:</Text> H. No. A-29,
                Ground Floor, H-1 Block B, Sector-Pi/2, Alpha, Greater Noida,
                Noida, Gautam Buddha Nagar - 201310, Uttar Pradesh
              </Text>
              <Text style={styles.companyAddress}>
                <Text style={styles.bold}>Warehouse Address:</Text> Near
                MUKHYALAY GATE PHARENDA ROAD, KHASRA NO 444, CHAUPARIYA, SADAR,
                Maharajganj, Uttar Pradesh, India, 273303
              </Text>
              <Text style={styles.companyAddress}>
                <Text style={styles.bold}>Contact No.:</Text> 7703070895,
                9310337574
              </Text>
              <Text style={styles.companyAddress}>
                <Text style={styles.bold}>Email Id:</Text>{" "}
                purchase@manmedhealth.com, contact@manmedhealth.com
              </Text>
            </View>
          </View>

          {/* --- INFO ROWS --- */}
          {/* Row 1: GSTIN & DL1 */}
          <View style={styles.infoRow}>
            <View style={{ width: "50%", paddingLeft: 4 }}>
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>GSTIN No.:</Text>{" "}
                {data.deliveryInfo.gstin || "09AATCM5824C1Z7"}
              </Text>
            </View>
            <View
              style={{
                width: "50%",
                borderLeft: "1px solid #000",
                paddingLeft: 4,
              }}
            >
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>DL No.1 :</Text>{" "}
                {data.deliveryInfo.dlNo1 || "ABC01D2025UP123456"}
              </Text>
            </View>
          </View>

          {/* Row 2: CIN & DL2 */}
          <View style={styles.infoRow}>
            <View style={{ width: "50%", paddingLeft: 4 }}>
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>CIN No.:</Text>{" "}
                {data.deliveryInfo.cin || "U21001UP2025PTC227613"}
              </Text>
            </View>
            <View
              style={{
                width: "50%",
                borderLeft: "1px solid #000",
                paddingLeft: 4,
              }}
            >
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>DL No.2 :</Text>{" "}
                {data.deliveryInfo.dlNo2 || "WLF21B2025UP009242"}
              </Text>
            </View>
          </View>

          {/* Row 3: PO No, Date, Delivery Date */}
          <View style={styles.infoRow}>
            <View style={{ width: "33%", paddingLeft: 4 }}>
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>P.O NO.:</Text>{" "}
                {data.purchaseOrderNumber}
              </Text>
            </View>
            <View
              style={{
                width: "33%",
                borderLeft: "1px solid #000",
                paddingLeft: 4,
              }}
            >
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>Date:</Text>{" "}
                {formatDate(data.purchaseDate)}
              </Text>
            </View>
            <View
              style={{
                width: "34%",
                borderLeft: "1px solid #000",
                paddingLeft: 4,
              }}
            >
              <Text style={styles.infoValue}>
                <Text style={styles.bold}>Delivery Date:</Text>{" "}
                {data.deliveryDate
                  ? formatDate(data.deliveryDate)
                  : data.items?.[0]?.deliveryDate
                  ? formatDate(data.items[0].deliveryDate)
                  : ""}
              </Text>
            </View>
          </View>

          {/* --- SUPPLIER INFO --- */}
          <View style={styles.supplierSection}>
            <Text style={styles.sectionHeader}>Supplier Info</Text>
            <Text style={{ fontSize: 9, fontWeight: "bold" }}>
              Name: {data.supplierInfo.name}
            </Text>
            <Text style={{ fontSize: 8, marginTop: 2 }}>
              Address: {data.supplierInfo.address}
            </Text>
            <View
              style={{ flexDirection: "row", marginTop: 2, flexWrap: "wrap" }}
            >
              <Text style={{ fontSize: 8, width: "33%" }}>
                GST: {data.supplierInfo.gstin}
              </Text>
              <Text style={{ fontSize: 8, width: "33%" }}>
                CIN: {data.supplierInfo.cin || "-------"}
              </Text>
              <Text style={{ fontSize: 8, width: "33%" }}>
                LIC NO: {data.supplierInfo.dlNo || "-------"}
              </Text>
              <Text style={{ fontSize: 8, width: "33%" }}>
                Phone: {data.supplierInfo.phone}
              </Text>
              <Text style={{ fontSize: 8, width: "33%" }}>
                Email: {data.supplierInfo.email}
              </Text>
              <Text style={{ fontSize: 8, width: "33%" }}>
                Contact Person: {data.supplierInfo.contactPerson}
              </Text>
            </View>
          </View>

          {/* --- TABLE HEADER --- */}
          <View style={styles.tableHeader}>
            {[
              "S.No.",
              "Brand Name",
              "Composition",
              "Specification",
              "Pack Size",
              "MRP",
              "Rate",
              "Qty",
              "Expiry",
              "Case Lot",
              "Amount",
              "Gst",
              "GST Amount",
              "Total Amount",
            ].map((title, i) => (
              <Text
                key={i}
                style={[
                  styles.tableCell,
                  { width: colWidths[i], fontWeight: "bold" },
                  i === colWidths.length - 1 ? { borderRight: "none" } : {},
                ]}
              >
                {title}
              </Text>
            ))}
          </View>

          {/* --- TABLE BODY --- */}
          {data.items.map((item, i) => {
            // Attempt to split name if it contains composition in brackets
            // e.g. "MAFEN S.P 15 (Aceclofenac...)"
            let brandName = item.name;
            let composition = item.category || "";

            const match = item.name.match(/^(.*?)\s*\((.*?)\)$/);
            if (match) {
              brandName = match[1];
              composition = match[2];
            }

            const amount = (Number(item.purchasePrice) || 0) * (Number(item.quantity) || 0);

            return (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: colWidths[0] }]}>
                  {i + 1}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellLeft,
                    { width: colWidths[1] },
                  ]}
                >
                  {brandName}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellLeft,
                    { width: colWidths[2] },
                  ]}
                >
                  {composition}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.tableCellLeft,
                    { width: colWidths[3] },
                  ]}
                >
                  {item.specification || "-"}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[4] }]}>
                  {item.packSize}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[5] }]}>
                  {Number(item.mrp || 0).toFixed(2)}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[6] }]}>
                  {Number(item.purchasePrice || 0).toFixed(2)}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[7] }]}>
                  {Number(item.quantity) || 0}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[8] }]}>
                  {/* Expiry Display */}
                  {formatDate(item.expiryDate || "")}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[9] }]}>
                  {/* Case Lot Placeholder */}
                  {"-"}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[10] }]}>
                  {amount.toFixed(2)}
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[11] }]}>
                  {Number(item.gstRate) || 0}%
                </Text>
                <Text style={[styles.tableCell, { width: colWidths[12] }]}>
                  {Number(item.gstAmount || 0).toFixed(2)}
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    { width: colWidths[13], borderRight: "none" },
                  ]}
                >
                  {Number(item.totalPrice || 0).toFixed(2)}
                </Text>
              </View>
            );
          })}

          {/* --- TOTALS ROW --- */}
          <View style={[styles.row, { borderBottom: "1px solid #000" }]}>
            {/* Empty cells for alignment */}
            <Text
              style={[
                styles.tableCell,
                {
                  width: "71%", // Sum of widths up to Amount
                  textAlign: "right",
                  paddingRight: 5,
                  fontWeight: "bold",
                },
              ]}
            >
              Grand Total
            </Text>
            <Text
              style={[
                styles.tableCell,
                { width: colWidths[10], fontWeight: "bold" },
              ]}
            >
              {totalAmountBeforeTax.toFixed(2)}
            </Text>
            <Text style={[styles.tableCell, { width: colWidths[11] }]}>
              {/* Empty GST Rate col */}
            </Text>
            <Text
              style={[
                styles.tableCell,
                { width: colWidths[12], fontWeight: "bold" },
              ]}
            >
              {totalGstAmount.toFixed(2)}
            </Text>
            <Text
              style={[
                styles.tableCell,
                {
                  width: colWidths[13],
                  fontWeight: "bold",
                  borderRight: "none",
                },
              ]}
            >
              {grandTotal.toFixed(2)}
            </Text>
          </View>

          {/* --- PO VALUE IN WORDS --- */}
          <View style={[styles.row, { padding: 4 }]}>
            <Text style={{ fontSize: 8 }}>
              <Text style={styles.bold}>PO value (in words):</Text>{" "}
              {numberToWords(grandTotal)} Only
            </Text>
          </View>

          {/* --- PAYMENT TERMS --- */}
          <View style={{ padding: 4, borderBottom: "1px solid #000" }}>
            <Text style={{ fontSize: 8 }}>
              <Text style={styles.bold}>PAYMENT TERMS :</Text>{" "}
              {data.paymentTerms
                ? `${data.paymentTerms}${typeof data.paymentTerms === 'number' ? ' Days' : ''}`
                : "30% advance(15% at the time of P.O+15% after artwork approval), 70% at the time of dispatch,after receving Invoice+Product Image+GR Copy."}
            </Text>
          </View>

          {/* --- TERMS & CONDITIONS --- */}
          <View style={styles.footerSection}>
            <Text style={{ fontSize: 8, fontWeight: "bold", marginBottom: 2 }}>
              TERMS & CONDITIONS
            </Text>
            <Text style={{ fontSize: 8, lineHeight: 1.3 }}>
              1. The price(s) mentioned above are inclusive of all taxes.
              {"\n"}
              2. The goods commodities must be supplied within due date
              otherwise, penalty shall be levied as per desired rate/percentage.
              {"\n"}
              3. Goods/commodities supplied must be identical as specified. Or
              similar to sample provided.
              {"\n"}
              4. The firm reserves the right to refuse that acceptance of
              delivery; if good(s) is/are found of inferior quality.
              {"\n"}
              5. A copy of this order form should be enclosed with the
              bill/invoice, otherwise payment will be held.
            </Text>
          </View>

          {/* --- DECLARATION --- */}
          <View style={[styles.row, { padding: 4 }]}>
            <Text style={{ fontSize: 8 }}>
              I/We(vendor) have to read and understood aforesaid and overleaf
              terms and conditions and have accepted the Purchase order on the
              side terms and conditions.
            </Text>
          </View>

          {/* --- SIGNATURES --- */}
          <View
            style={[
              styles.signatureRow,
              { alignItems: "center", marginTop: 20 },
            ]}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontSize: 9 }}>
                For MANMED HEALTH PRIVATE LIMITED
              </Text>
              {/* Placeholder for Stamp */}
              {/* <View
                style={{
                  height: 40,
                  width: 100,
                  border: "1px dashed #ccc",
                  marginLeft: 10,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 6, color: "#ccc" }}>Stamp Here</Text>
              </View> */}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontSize: 9 }}>Authorized Signatory:</Text>
              {/* Placeholder for Signature */}
              <Text style={{ fontSize: 8, marginLeft: 5 }}>
                _______________________
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
