import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
  Svg,
  Path,
} from "@react-pdf/renderer";
import JsBarcode from "jsbarcode";
import logo from "../../../logo/logo_light.png";
import locationIcon from "../../Icons/location.png";
import phoneIcon from "../../Icons/phone.png";
import emailIcon from "../../Icons/email.png";
import cartIcon from "../../Icons/cart.jpg";
import { PurchasePayload } from "../../../types/purchase";
import numberToWords from "../../../helper/numToWords";
import { formatExpiryInMonths } from "../../../helper/dateUtils";

const InfoSection = ({ data }: { data: PurchasePayload }) => (
  <View style={styles.section}>
    {/* TOP ROW: SUPP CODE + PO NO */}
    <View style={styles.row}>
      <View style={[styles.inlineRow, { width: "48%" }]}>
        <Text style={{ ...styles.label, width: 90 }}>SUPP CODE</Text>
        <Text style={styles.colon}>:</Text>
        <Text style={styles.value}>{"-"}</Text>
      </View>

      <View style={[styles.inlineRow, { width: "48%" }]}>
        <Text style={{ ...styles.label, width: 90 }}>PO No.</Text>
        <Text style={styles.colon}>:</Text>
        <Text style={styles.value}>{data.purchaseOrderNumber}</Text>
      </View>
    </View>

    {/* MAIN INFO TABLE */}
    <View style={styles.infoTable}>
      {/* Supplier Info */}
      <View style={[styles.infoCard]}>
        <View style={styles.titleRow}>
          <Svg width="12" height="12" viewBox="0 0 24 24" style={styles.icon}>
            <Path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10
                 10-4.48 10-10S17.52 2 12 2zm0 3a2 2 0 110 4 2 2 0 010-4zm0 14c-2.67 0-5.33-1.34-6-4h12c-.67 2.66-3.33 4-6 4z"
              fill="#1E88E5"
            />
          </Svg>
          <Text style={styles.sectionTitle}>Supplier Info</Text>
        </View>

        <View style={styles.infoContent}>
          {[
            ["Name", data.supplierInfo.name],
            ["Address", data.supplierInfo.address],
            ["GST", data.supplierInfo.gstin],
            ["CIN", data.supplierInfo.cin],
            ["DL", data.supplierInfo.dlNo],
            ["Phone", data.supplierInfo.phone],
            ["Email", data.supplierInfo.email],
            ["Contact Per.", data.supplierInfo.contactPerson],
          ]
            .filter(([, v]) => v)
            .map(([label, value], i) => (
              <View key={i} style={styles.tableRowLike}>
                <Text style={styles.key}>{label}</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ))}

          <Text style={styles.note}>
            DEAR SIR,{"\n"}PLEASE SUPPLY THE UNDER MENTIONED GOODS SUBJECT TO
            TERMS AND CONDITIONS SPECIFIED HEREUNDER.
          </Text>
        </View>
      </View>

      {/* Delivery Info */}
      <View style={[styles.infoCard]}>
        <View style={styles.titleRow}>
          <Svg width="12" height="12" viewBox="0 0 24 24" style={styles.icon}>
            <Path
              d="M4 4h16v2H4zm0 4h10v2H4zm0 4h7v2H4zm10 2h6v6h-6z"
              fill="#1E88E5"
            />
          </Svg>
          <Text style={styles.sectionTitle}>Delivery Info</Text>
        </View>

        <View style={styles.infoContent}>
          {[
            ["Name", data.deliveryInfo.name],
            ["Address", data.deliveryInfo.address],
            ["GST", data.deliveryInfo.gstin],
            ["CIN", data.deliveryInfo.cin],
            ["DL", data.deliveryInfo.dlNo1],
            ["Phone", data.deliveryInfo.phone],
            ["Email", data.deliveryInfo.email],
            ["Contact Per.", data.deliveryInfo.contactPerson],
          ]
            .filter(([, v]) => v)
            .map(([label, value], i) => (
              <View key={i} style={styles.tableRowLike}>
                <Text style={styles.key}>{label}</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ))}
        </View>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  page: {
    fontSize: 12,
    backgroundColor: "#fff",
    padding: 20,
  },
  main: {
    border: "2px ridge #1E88E5",
  },
  header: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    borderBottom: "2px ridge #1E88E5",
  },
  leftHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
    width: "50%",
  },
  rightHeader: {
    flexDirection: "column",
    alignItems: "flex-end",
    width: "30%",
    gap: 10,
  },

  barcode: { width: 200, height: 30 },
  logo: { width: 130, height: 80 },
  title: {
    fontSize: 25,
    color: "#1E88E5",
    textAlign: "center",
    fontWeight: 600,
  },
  section: { padding: "10 20 10 20", borderBottom: "2px ridge #1E88E5" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  inlineRow: { flexDirection: "row", alignItems: "center" },

  sectionTitle: {
    fontSize: 12,
    color: "#1E88E5",
    fontWeight: 700,
    marginLeft: 4,
  },
  label: { fontSize: 9, fontWeight: 600, color: "#333" },
  value: { fontSize: 9, flex: 1, flexWrap: "wrap" },
  colon: { marginHorizontal: 2, fontWeight: 700 },

  infoTable: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  infoCard: {
    width: "45%",
    borderWidth: 1,
    borderColor: "#1E88E5",
    borderRadius: 3,
    padding: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    borderBottomWidth: 1,
    borderColor: "#1E88E5",
    paddingBottom: 3,
  },
  icon: { marginRight: 4 },

  infoContent: { marginTop: 3 },
  tableRowLike: { flexDirection: "row", marginBottom: 3, alignItems: "flex-start", width: "100%" },
  key: { fontSize: 9, fontWeight: 600, width: 80 },
  note: {
    marginTop: 8,
    fontSize: 8,
    lineHeight: 1.3,
    color: "#333",
    textAlign: "justify",
  },
  tableWrapper: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#1E88E5",
    marginTop: 6,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "stretch",
    borderBottomWidth: 1,
    borderColor: "#1E88E5",
  },
  headerRow: {
    backgroundColor: "#1E88E5",
  },
  cell: {
    borderRightWidth: 1,
    borderColor: "#1E88E5",
    padding: 2,
    fontSize: 7,
    textAlign: "center",
  },
  headerCell: {
    color: "white",
    fontWeight: 700,
    fontSize: 7.5,
  },
  gstGroup: {
    borderColor: "#fff",
    textAlign: "center",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  gstGroupTitle: {
    textAlign: "center",
    color: "white",
    fontSize: 8,
    fontWeight: 700,
    borderBottomWidth: 1,
    borderColor: "#fff",
    paddingVertical: 2,
    marginVertical: 2,
  },
  gstSubRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  gstGroupBody: {
    flexDirection: "row",
  },
  subHeader: {
    backgroundColor: "#1E88E5",
    fontSize: 5.5,
  },
  footer: {
    marginTop: 30,
    borderTop: "2px ridge #1E88E5",
    paddingTop: 10,
    paddingBottom: 10,
    textAlign: "center",
    fontSize: 10,
    backgroundColor: "#1E88E5",
    color: "#fff",
    fontWeight: 550,
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  signatureSection: {
    marginTop: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 40,
  },
  signatureBox: {
    width: "40%",
    textAlign: "center",
    borderTop: "1px solid #1E88E5",
    paddingTop: 5,
  },
  watermarkContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1, // Ensure it's behind content or use opacity appropriately
  },
  watermarkText: {
    fontSize: 100,
    color: 'red',
    opacity: 0.2, // Light opacity
    transform: 'rotate(-45deg)',
    fontWeight: 'bold',
  },
});

const COL = {
  SN: 20,
  DESC: 200,
  COMP: 240,
  DEL: 45,
  PACK: 40,
  MRP: 45,
  RATE: 45,
  GSTR: 40,
  TAXA: 65,
  QTY: 35,
  GSTR_SUB: 35,
  GSTA_SUB: 45,
  TOTAL: 55,
};

// Calculated widths for groups
const GST_GROUP_WIDTH = COL.GSTR_SUB + COL.GSTA_SUB;

const generateBarcode = (text: string): string => {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, text, {
    format: "CODE128",
    displayValue: false, // hides the text under barcode
    width: 2,
    height: 50,
    margin: 0,
  });
  return canvas.toDataURL("image/png");
};

const InvoicePDF = ({ data }: { data: PurchasePayload }) => {
  const barcodeSrc = generateBarcode(data?.purchaseOrderNumber || "INV-000");

  return (
    <Document>
      <Page size={[1000, 1200]} orientation="landscape" style={styles.page}>
         {/* Watermark Overlay */}
        {data.status === "CANCELLED" && (
          <View style={styles.watermarkContainer}>
            <Text style={styles.watermarkText}>CANCELLED</Text>
          </View>
        )}

        <View style={styles.main}>
          {/* Header Part */}
          <View style={styles.header}>
            <View style={styles.leftHeader}>
              <Image src={logo} style={styles.logo} />
              <View style={{ flexDirection: "column", gap: 10 }}>
                <Text style={styles.title}>Manmed Health Pvt. Ltd.</Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    gap: 10,
                  }}
                >
                  <Image src={locationIcon} style={{ width: 15, height: 15 }} />
                  <Text>
                    {" "}
                    H. No. A-29, Ground Floor, H-1 Block B, Sector-Pi/2,
                    {"\n"}
                    Alpha, Greater Noida, Noida,
                    {"\n"}
                    Gautam Buddha Nagar - 201310, Uttar Pradesh
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Image src={phoneIcon} style={{ width: 15, height: 15 }} />
                  <Text>+91 9310337574</Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Image src={emailIcon} style={{ width: 15, height: 15 }} />
                  <Text>contact@manmedhealth.com</Text>
                </View>
              </View>
            </View>
            <View style={styles.rightHeader}>
              <Image src={cartIcon} style={{ width: 30, height: 30 }} />
              <Text
                style={{ fontSize: 18, fontWeight: 600, textAlign: "right" }}
              >
                PURCHASE ORDER
              </Text>
              <Image src={barcodeSrc} style={styles.barcode} />
              <Text style={{ fontSize: 15, fontWeight: 400 }}>
                Date :{" "}
                {new Date(data.purchaseDate)
                  .toLocaleDateString("en-GB")
                  .replace(/\//g, "-")}
              </Text>
            </View>
          </View>

          {/* Important Details */}
          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{ flexDirection: "row", alignItems: "center", width: "48%" }}
              >
                <Text style={{ ...styles.label, width: 70 }}>
                  GSTIN No.
                </Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}>{data.deliveryInfo.gstin}</Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", width: "48%" }}
              >
                <Text style={{ ...styles.label, width: 70 }}>DL No.1</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}>{data.deliveryInfo.dlNo1}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View
                style={{ flexDirection: "row", alignItems: "center", width: "48%" }}
              >
                <Text style={{ ...styles.label, width: 70 }}>CIN No.</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}>{data.deliveryInfo.cin}</Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", width: "48%" }}
              >
                <Text style={{ ...styles.label, width: 70 }}>DL No.2</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}>{data.deliveryInfo.dlNo2}</Text>
              </View>
            </View>
          </View>

          {/* INFO */}
          <InfoSection data={data} />

          {/* ITEMS TABLE */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medicine Details</Text>

            <View style={styles.tableWrapper}>
              {/* ===== Header ===== */}
              <View style={[styles.tableRow, styles.headerRow]}>
                <Text style={[styles.cell, styles.headerCell, { width: COL.SN }]}>SN.</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.DESC, textAlign: "left" }]}>Description of Goods</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.COMP, textAlign: "left" }]}>Composition</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.DEL }]}>Delivery</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.PACK }]}>Pack</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.MRP }]}>MRP</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.RATE }]}>Rate</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.GSTR }]}>GST%</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.TAXA }]}>Taxable</Text>
                <Text style={[styles.cell, styles.headerCell, { width: COL.QTY }]}>Qty</Text>

                {["CGST", "SGST", "IGST"].map((group, gIndex) => (
                  <View key={gIndex} style={[styles.gstGroup, { width: GST_GROUP_WIDTH }]}>
                    <Text style={styles.gstGroupTitle}>{group}</Text>
                    <View style={styles.gstSubRow}>
                      <Text style={[styles.cell, styles.headerCell, styles.subHeader, { width: COL.GSTR_SUB }]}>Rate</Text>
                      <Text style={[styles.cell, styles.headerCell, styles.subHeader, { width: COL.GSTA_SUB }]}>Amount</Text>
                    </View>
                  </View>
                ))}

                <Text style={[styles.cell, styles.headerCell, { width: COL.TOTAL, borderRightWidth: 0 }]}>Total Amount</Text>
              </View>

              {/* ===== Body ===== */}
              {data?.items?.map((item, i) => (
                <View key={i} style={[styles.tableRow]}>
                  <Text style={[styles.cell, { width: COL.SN }]}>{i + 1}</Text>
                  <Text style={[styles.cell, { width: COL.DESC, textAlign: "left", paddingLeft: 4 }]}>
                    {item.name} {item.realCategory ? `(${item.realCategory})` : ""}{item.expiryDate ? ` | Exp: ${formatExpiryInMonths(item.expiryDate, item.manufacturingDate)}` : ""}
                  </Text>
                  <Text style={[styles.cell, { width: COL.COMP, textAlign: "left", paddingLeft: 4 }]}>
                    {item.category || "-"}
                  </Text>
                  <Text style={[styles.cell, { width: COL.DEL }]}>{item.deliveryDate || "-"}</Text>
                  <Text style={[styles.cell, { width: COL.PACK }]}>{item.packSize}</Text>
                  <Text style={[styles.cell, { width: COL.MRP, textAlign: "right", paddingRight: 4 }]}>
                    {Number(item.mrp || 0).toFixed(2)}
                  </Text>
                  <Text style={[styles.cell, { width: COL.RATE, textAlign: "right", paddingRight: 4 }]}>
                    {Number(item.purchasePrice || 0).toFixed(2)}
                  </Text>
                  <Text style={[styles.cell, { width: COL.GSTR, textAlign: "right", paddingRight: 4 }]}>
                    {Number(item.gstRate) || 0}%
                  </Text>
                  <Text style={[styles.cell, { width: COL.TAXA, textAlign: "right", paddingRight: 4 }]}>
                    {(Number(item.purchasePrice || 0) * Number(item.quantity || 0)).toFixed(2)}
                  </Text>
                  <Text style={[styles.cell, { width: COL.QTY }]}>{Number(item.quantity) || 0}</Text>
 
                  {/* CGST / SGST / IGST */}
                  {(() => {
                    const gstRate = Number(item.gstRate) || 0;
                    const taxableAmt = Number(item.purchasePrice || 0) * Number(item.quantity || 0);
                    
                    const supplierGST = data.supplierInfo.gstin || "";
                    const deliveryGST = data.deliveryInfo.gstin || "";
                    const isIntraState = supplierGST.substring(0, 2) === deliveryGST.substring(0, 2);
 
                    const cgstRate = isIntraState ? (gstRate / 2) : 0;
                    const sgstRate = isIntraState ? (gstRate / 2) : 0;
                    const igstRate = !isIntraState ? gstRate : 0;
 
                    const cgstAmt = (taxableAmt * cgstRate) / 100;
                    const sgstAmt = (taxableAmt * sgstRate) / 100;
                    const igstAmt = (taxableAmt * igstRate) / 100;
 
                    return (
                      <>
                        {/* CGST */}
                        <View style={styles.gstGroupBody}>
                          <Text style={[styles.cell, { width: COL.GSTR_SUB }]}>{cgstRate > 0 ? `${cgstRate}%` : ""}</Text>
                          <Text style={[styles.cell, { width: COL.GSTA_SUB }]}>{cgstAmt > 0 ? cgstAmt.toFixed(2) : ""}</Text>
                        </View>
                        {/* SGST */}
                        <View style={styles.gstGroupBody}>
                          <Text style={[styles.cell, { width: COL.GSTR_SUB }]}>{sgstRate > 0 ? `${sgstRate}%` : ""}</Text>
                          <Text style={[styles.cell, { width: COL.GSTA_SUB }]}>{sgstAmt > 0 ? sgstAmt.toFixed(2) : ""}</Text>
                        </View>
                        {/* IGST */}
                        <View style={styles.gstGroupBody}>
                          <Text style={[styles.cell, { width: COL.GSTR_SUB }]}>{igstRate > 0 ? `${igstRate}%` : ""}</Text>
                          <Text style={[styles.cell, { width: COL.GSTA_SUB }]}>{igstAmt > 0 ? igstAmt.toFixed(2) : ""}</Text>
                        </View>
                      </>
                    );
                  })()}
 
                  <Text style={[styles.cell, { width: COL.TOTAL, fontWeight: 700, textAlign: "right", paddingRight: 4, borderRightWidth: 0 }]}>
                    {(Number(item.totalPrice) * Number(item.quantity)).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* PAYMENT / CHECKOUT INFO */}
          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "60%",
                }}
              >
                <Text style={{ ...styles.label, width: 120 }}>PO value (in words)</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9, flex: 1 }}>
                  {numberToWords(data.finalAmount)}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "35%",
                }}
              >
                <Text style={{ ...styles.label, width: 90 }}>Final Amount</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9, fontWeight: 700 }}>{Number(data.finalAmount || 0).toFixed(2)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "95%",
                }}
              >
                <Text style={{ ...styles.label, width: 120 }}>PAYMENT TERMS</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9, flex: 1 }}>{data.paymentTerms}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View style={{ flexDirection: "row", width: "95%" }}>
                <Text style={{ ...styles.label, width: 140 }}>TERMS & CONDITIONS</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9, flex: 1, lineHeight: 1.4 }}>
                  1. The price(s) mentioned below is inclusive of all taxes.
                  {"\n"}
                  2. The goods commodities must be supplied within due date
                  otherwise, penalty shall be levied as per desired
                  rate/percentage.
                  {"\n"}
                  3. Goods/commodities supplied must be identical as specified.
                  {"\n"}
                  4. The firm reserves the right to refuse that acceptance of
                  delivery; if good{"(s)"} is/are found of inferior quality.
                  {"\n"}
                  5. A copy of this order form should be enclosed with the
                  bill/invoice, otherwise payment will be held.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "48%",
                }}
              >
                <Text style={{ ...styles.label, width: 130 }}>TRANSPORTER NAME</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}></Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "48%",
                }}
              >
                <Text style={{ ...styles.label, width: 60 }}>MODE</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}></Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "95%",
                }}
              >
                <Text style={{ ...styles.label, width: 130 }}>DELIVERY LOCATION</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9, flex: 1 }}>
                  {data.deliveryInfo.address}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View style={{ flexDirection: "row", width: "95%" }}>
                <Text style={{ fontSize: 9, flex: 1, lineHeight: 1.4 }}>
                  I/We(vendor) have to read and understood aforesaid and
                  overleaf terms and conditions and have accepted the Purchase order on the side terms and
                  conditions.
                </Text>
              </View>
              <View style={{ flexDirection: "row", width: "40%", justifyContent: "flex-end" }}>
                <Text style={{ ...styles.label, fontSize: 10 }}>
                  For MANMED HEALTH PRIVATE LIMITED
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "48%",
                }}
              >
                <Text style={{ ...styles.label, width: 60 }}>DATE</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}></Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "48%",
                }}
              >
                <Text style={{ ...styles.label, width: 80 }}>SIGNATURE</Text>
                <Text style={styles.colon}>:</Text>
                <Text style={{ fontSize: 9 }}></Text>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
