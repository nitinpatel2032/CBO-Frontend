import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import logo from "../../../logo/logo_light.png";
import numberToWords from "../../../helper/numToWords";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";

// ─── Column Widths ────────────────────────────────────────────────────────────
const COL = {
  SN: 24,
  NAME: 90,
  COMP: 130,
  SPEC: 120,
  PACK: 36,
  MRP: 36,
  RATE: 34,
  QTY: 30,
  EXPIRY: 52,
  CASELOT: 34,
  AMOUNT: 52,
  GST: 26,
  GST_AMT: 46,
  CGST_R: 24,
  CGST_A: 36,
  SGST_R: 24,
  SGST_A: 36,
  IGST_R: 24,
  IGST_A: 36,
  TOTAL: 52,
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontSize: 7.5,
    backgroundColor: "#fff",
    padding: 16,
  },

  // ── Outer wrapper ──
  main: {
    border: "1.2pt solid #000",
  },

  // ── Header ──
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: "8 12",
    borderBottom: "1px solid #000",
    gap: 10,
    backgroundColor: "#fff",
  },
  logo: { width: 80, height: 50 },
  companyBlock: { flex: 1, flexDirection: "column", gap: 2 },
  companyName: { fontSize: 16, color: "#000", fontWeight: 700 },
  companyMeta: { fontSize: 6.2, color: "#222", lineHeight: 1.45 },
  metaLabel: { fontSize: 6.2, color: "#000", fontWeight: 700 },

  // ── License / GSTIN row ──
  licSection: {
    padding: "4 12",
    borderBottom: "1px solid #000",
    backgroundColor: "#fff",
  },
  licRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  licItem: { flexDirection: "row", width: "48%" },
  licLabel: { fontSize: 7, fontWeight: 700, color: "#000" },
  licVal: { fontSize: 7, color: "#222" },
  colon: { marginHorizontal: 2, fontWeight: 700 },

  // ── PO row ──
  poRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: "4 12",
    borderBottom: "1px solid #000",
    backgroundColor: "#fff",
  },
  poItem: { flexDirection: "row", alignItems: "center" },
  poLabel: { fontSize: 7.5, fontWeight: 700, color: "#000" },
  poVal: { fontSize: 7.5, color: "#222" },

  // ── Supplier ──
  // ── Supplier ──
  suppSection: {
    padding: "6 12",
    borderBottom: "1pt solid #000",
    backgroundColor: "#fff",
  },
  suppTitle: {
    fontSize: 8,
    fontWeight: 700,
    color: "#000",
    marginBottom: 3,
  },

  // Full-width row (Name, Address)
  suppRowFull: {
    flexDirection: "row",
    width: "100%",
    marginBottom: 2,
    alignItems: "flex-start",
  },

  // 3-column grid row
  suppGrid: {
    flexDirection: "row",
    width: "100%",
    marginBottom: 2,
  },
  suppCol: {
    flexDirection: "row",
    width: "33.33%",
    alignItems: "flex-start",
  },

  sLabel: { fontSize: 7, fontWeight: 700, color: "#000", width: 58 },
  sVal: { fontSize: 7, color: "#222", flex: 1 },

  // ── Table ──
  tableSection: {
    padding: "5 12",
    borderBottom: "1px solid #000",
    backgroundColor: "#fff",
  },
  tableWrap: { borderWidth: 1, borderColor: "#000" },

  tRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#000",
  },

  // Header row: dark background with white text
  hdrRow: { backgroundColor: "#fff" },

  // Grand total row: very light grey, no blue
  grandRow: { backgroundColor: "#fff", borderTop: "1px solid #000" },

  cell: {
    borderRightWidth: 1,
    borderColor: "#000",
    paddingVertical: 2,
    paddingHorizontal: 2,
    fontSize: 6.2,
    textAlign: "center",
  },
  hCell: { color: "#111", fontWeight: 700, fontSize: 6.5 },
  bCell: { color: "#111", fontSize: 6.2 },
  lCell: { textAlign: "left", paddingLeft: 3 },
  rCell: { textAlign: "right", paddingRight: 2 },
  noR: { borderRightWidth: 0 },

  // ── GST sub-group header ──
  gstGrp: {
    borderRightWidth: 1,
    borderColor: "#000",
    flexDirection: "column",
  },
  gstTitle: {
    color: "#000",
    fontWeight: 700,
    fontSize: 6.5,
    textAlign: "center",
    borderBottomWidth: 1,
    borderColor: "#000",
    paddingVertical: 2,
  },
  gstSub: { flexDirection: "row" },
  gstSubCell: {
    color: "#000",
    fontSize: 5.8,
    textAlign: "center",
    paddingVertical: 1,
    borderRightWidth: 1,
    borderColor: "#000",
  },
  gstSubLast: { borderRightWidth: 0 },

  // ── Summary (PO value in words + final amount) ──
  summarySection: {
    padding: "5 12",
    borderBottom: "1px solid #000",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  wordsBlock: { flexDirection: "row", alignItems: "flex-start", flex: 1 },
  wordsLabel: { fontSize: 7.5, fontWeight: 700, color: "#000" },
  wordsVal: { fontSize: 7.5, color: "#222", flex: 1 },
  amtBlock: { flexDirection: "row", alignItems: "center" },
  amtLabel: { fontSize: 7.5, fontWeight: 700, color: "#000" },
  amtVal: { fontSize: 9, fontWeight: 700, color: "#000" },

  // ── Payment Terms (single line row) ──
  paymentSection: {
    padding: "4 12",
    borderBottom: "1px solid #000",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  paymentLabel: { fontSize: 7.5, fontWeight: 700, color: "#000" },
  paymentVal: { fontSize: 7.5, color: "#222" },

  // ── Terms & Conditions ──
  termsSection: {
    padding: "5 12",
    borderBottom: "1px solid #000",
    backgroundColor: "#fff",
  },
  termsLabel: {
    fontSize: 7.5,
    fontWeight: 700,
    color: "#000",
    marginBottom: 3,
  },
  termsVal: { fontSize: 6.8, color: "#222", lineHeight: 1.5 },

  // ── Signature ──
  signSection: {
    padding: "5 12",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #000",
    backgroundColor: "#fff",
  },
  signSectionBottom: {
    padding: "5 12",
    height: "50px",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  signText: { fontSize: 6.8, color: "#222", lineHeight: 1.4, width: "55%" },
  signFor: { fontSize: 7.5, fontWeight: 500, color: "#000" },
  signRight: { alignItems: "flex-end", width: "42%" },
  signAuth: { fontSize: 7.5, fontWeight: 500, color: "#000", width: "200px" },

  // ── Watermark ──
  wm: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: -1,
  },
  wmText: {
    fontSize: 80,
    color: "red",
    opacity: 0.13,
    transform: "rotate(-45deg)",
    fontWeight: "bold",
  },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt2 = (n: any) => Number(n || 0).toFixed(2);
const fmtDate = (d: string) =>
  d ? new Date(d).toLocaleDateString("en-GB") : "-";

// ─── Component ────────────────────────────────────────────────────────────────
const InvoicePDF = ({ data }: { data: PDFPurchaseData }) => {
  const grandTaxable = data.items.reduce(
    (s, i) => s + Number(i.taxableAmount || 0),
    0,
  );
  const grandGST = data.items.reduce((s, i) => s + Number(i.gstAmount || 0), 0);
  const grandTotal = data.items.reduce(
    (s, i) => s + Number(i.totalAmount || 0),
    0,
  );
  const grandCGST = data.items.reduce(
    (s, i) => s + Number(i.cgstAmount || 0),
    0,
  );
  const grandSGST = data.items.reduce(
    (s, i) => s + Number(i.sgstAmount || 0),
    0,
  );
  const grandIGST = data.items.reduce(
    (s, i) => s + Number(i.igstAmount || 0),
    0,
  );

  const hasCGST = data.items.some((i) => Number(i.cgstAmount || 0) > 0);
  const hasSGST = data.items.some((i) => Number(i.sgstAmount || 0) > 0);
  const hasIGST = data.items.some((i) => Number(i.igstAmount || 0) > 0);

  const labelSpan =
    COL.SN +
    COL.NAME +
    COL.COMP +
    COL.SPEC +
    COL.PACK +
    COL.MRP +
    COL.RATE +
    COL.QTY +
    COL.EXPIRY +
    COL.CASELOT;

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={S.page}>
        {/* Cancelled watermark */}
        {data.status === "CANCELLED" && (
          <View style={S.wm}>
            <Text style={S.wmText}>CANCELLED</Text>
          </View>
        )}

        <View style={S.main}>
          {/* ══ HEADER ══ */}
          <View style={S.header}>
            <Image src={logo} style={S.logo} />
            <View style={S.companyBlock}>
              <Text style={S.companyName}>MANMED HEALTH PVT. LTD.</Text>

              <Text style={S.companyMeta}>
                <Text style={S.metaLabel}>Registered Office: </Text>
                {
                  "H. No. A-29, Ground Floor, H-1 Block B, Sector-Pi/2, Alpha, Greater Noida, Noida, Gautam Buddha Nagar - 201310, Uttar Pradesh\n"
                }
              </Text>

              <Text style={S.companyMeta}>
                <Text style={S.metaLabel}>Warehouse Address: </Text>
                {
                  "Near MUKHYALAY GATE PHARENDA ROAD, KHASRA NO 444, CHAUPARIYA, SADAR, Maharajganj, Uttar Pradesh, India, 273303\n"
                }
              </Text>

              <Text style={S.companyMeta}>
                <Text style={S.metaLabel}>Contact No.: </Text>
                {"7703070895, 9310337574     "}
              </Text>

              <Text style={S.companyMeta}>
                <Text style={S.metaLabel}>Email Id: </Text>
                {"purchase@manmedhealth.com, contact@manmedhealth.com"}
              </Text>
            </View>
          </View>

          {/* ══ GSTIN / DL ══ */}
          <View style={S.licSection}>
            <View style={S.licRow}>
              <View style={S.licItem}>
                <Text style={S.licLabel}>GSTIN No. : </Text>
                <Text style={S.licVal}>{data.deliveryInfo?.gstin || "-"}</Text>
              </View>
              <View style={S.licItem}>
                <Text style={S.licLabel}>DL No.1 : </Text>
                <Text style={S.licVal}>{data.deliveryInfo?.dlNo1 || "-"}</Text>
              </View>
            </View>
            <View style={[S.licRow, { marginBottom: 0 }]}>
              <View style={S.licItem}>
                <Text style={S.licLabel}>CIN No. : </Text>
                <Text style={S.licVal}>{data.deliveryInfo?.cin || "-"}</Text>
              </View>
              <View style={S.licItem}>
                <Text style={S.licLabel}>DL No.2 : </Text>
                <Text style={S.licVal}>{data.deliveryInfo?.dlNo2 || "-"}</Text>
              </View>
            </View>
          </View>

          {/* ══ PO / DATE / DELIVERY DATE ══ */}
          <View style={S.poRow}>
            <View style={S.poItem}>
              <Text style={S.poLabel}>P.O NO. : </Text>
              <Text style={S.poVal}>{data.purchaseOrderNumber}</Text>
            </View>
            <View style={S.poItem}>
              <Text style={S.poLabel}>Date : </Text>
              <Text style={S.poVal}>{fmtDate(data.purchaseDate)}</Text>
            </View>
            <View style={S.poItem}>
              <Text style={S.poLabel}>Delivery Date : </Text>
              <Text style={S.poVal}>{data.deliveryDate || "-"}</Text>
            </View>
          </View>

          {/* ══ SUPPLIER INFO ══ */}
          <View style={S.suppSection}>
            <Text style={S.suppTitle}>Supplier Info</Text>

            {/* Row 1: Name — full width */}
            <View style={S.suppRowFull}>
              <Text style={S.sLabel}>Name</Text>
              <Text style={S.colon}>:</Text>
              <Text style={S.sVal}>{data.supplierInfo?.name || "-"}</Text>
            </View>

            {/* Row 2: Address — full width */}
            <View style={S.suppRowFull}>
              <Text style={S.sLabel}>Address</Text>
              <Text style={S.colon}>:</Text>
              <Text style={S.sVal}>{data.supplierInfo?.address || "-"}</Text>
            </View>

            {/* Row 3: GST | CIN | LIC NO — 3 columns */}
            <View style={S.suppGrid}>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>GST</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>{data.supplierInfo?.gstin || "-"}</Text>
              </View>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>CIN</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>{data.supplierInfo?.cin || "-"}</Text>
              </View>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>LIC NO</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>{data.supplierInfo?.dlNo || "-"}</Text>
              </View>
            </View>

            {/* Row 4: Phone | Email | Contact Person — 3 columns */}
            <View style={S.suppGrid}>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>Phone</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>{data.supplierInfo?.phone || "-"}</Text>
              </View>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>Email</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>{data.supplierInfo?.email || "-"}</Text>
              </View>
              <View style={S.suppCol}>
                <Text style={S.sLabel}>Contact Person</Text>
                <Text style={S.colon}>:</Text>
                <Text style={S.sVal}>
                  {data.supplierInfo?.contactPerson || "-"}
                </Text>
              </View>
            </View>
          </View>

          {/* ══ ITEMS TABLE ══ */}
          <View style={S.tableSection}>
            <View style={S.tableWrap}>
              {/* Table Header */}
              <View style={[S.tRow, S.hdrRow]}>
                <Text style={[S.cell, S.hCell, { width: COL.SN }]}>S.No.</Text>
                <Text style={[S.cell, S.hCell, S.lCell, { width: COL.NAME }]}>
                  Brand Name
                </Text>
                <Text style={[S.cell, S.hCell, S.lCell, { width: COL.COMP }]}>
                  Composition
                </Text>
                <Text style={[S.cell, S.hCell, S.lCell, { width: COL.SPEC }]}>
                  Specification
                </Text>
                <Text style={[S.cell, S.hCell, { width: COL.PACK }]}>
                  Pack{"\n"}Size
                </Text>
                <Text style={[S.cell, S.hCell, { width: COL.MRP }]}>MRP</Text>
                <Text style={[S.cell, S.hCell, { width: COL.RATE }]}>Rate</Text>
                <Text style={[S.cell, S.hCell, { width: COL.QTY }]}>Qty</Text>
                <Text style={[S.cell, S.hCell, { width: COL.EXPIRY }]}>
                  Expiry
                </Text>
                <Text style={[S.cell, S.hCell, { width: COL.CASELOT }]}>
                  Case{"\n"}Lot
                </Text>
                <Text style={[S.cell, S.hCell, { width: COL.AMOUNT }]}>
                  Amount
                </Text>
                <Text style={[S.cell, S.hCell, { width: COL.GST }]}>Gst</Text>
                <Text style={[S.cell, S.hCell, { width: COL.GST_AMT }]}>
                  GST{"\n"}Amount
                </Text>

                {hasCGST && (
                  <View style={[S.gstGrp, { width: COL.CGST_R + COL.CGST_A }]}>
                    <Text style={S.gstTitle}>CGST</Text>
                    <View style={S.gstSub}>
                      <Text style={[S.gstSubCell, { width: COL.CGST_R }]}>
                        Rate
                      </Text>
                      <Text
                        style={[
                          S.gstSubCell,
                          S.gstSubLast,
                          { width: COL.CGST_A },
                        ]}
                      >
                        Amt
                      </Text>
                    </View>
                  </View>
                )}
                {hasSGST && (
                  <View style={[S.gstGrp, { width: COL.SGST_R + COL.SGST_A }]}>
                    <Text style={S.gstTitle}>SGST</Text>
                    <View style={S.gstSub}>
                      <Text style={[S.gstSubCell, { width: COL.SGST_R }]}>
                        Rate
                      </Text>
                      <Text
                        style={[
                          S.gstSubCell,
                          S.gstSubLast,
                          { width: COL.SGST_A },
                        ]}
                      >
                        Amt
                      </Text>
                    </View>
                  </View>
                )}
                {hasIGST && (
                  <View style={[S.gstGrp, { width: COL.IGST_R + COL.IGST_A }]}>
                    <Text style={S.gstTitle}>IGST</Text>
                    <View style={S.gstSub}>
                      <Text style={[S.gstSubCell, { width: COL.IGST_R }]}>
                        Rate
                      </Text>
                      <Text
                        style={[
                          S.gstSubCell,
                          S.gstSubLast,
                          { width: COL.IGST_A },
                        ]}
                      >
                        Amt
                      </Text>
                    </View>
                  </View>
                )}

                <Text style={[S.cell, S.hCell, S.noR, { width: COL.TOTAL }]}>
                  Total{"\n"}Amount
                </Text>
              </View>

              {/* Table Body */}
              {data?.items?.map((item, i) => {
                const isLast = i === data.items.length - 1;
                const taxable = Number(item.taxableAmount || 0);
                const gstAmt = Number(item.gstAmount || 0);
                const totalAmt = Number(item.totalAmount || 0);
                const gstPct = Number(item.gstPercent || 0);
                const cgstPct = Number(item.cgstPercent || 0);
                const cgstAmt = Number(item.cgstAmount || 0);
                const sgstPct = Number(item.sgstPercent || 0);
                const sgstAmt = Number(item.sgstAmount || 0);
                const igstPct = Number(item.igstPercent || 0);
                const igstAmt = Number(item.igstAmount || 0);

                return (
                  <View
                    key={i}
                    style={[S.tRow, isLast ? { borderBottomWidth: 0 } : {}]}
                  >
                    <Text style={[S.cell, S.bCell, { width: COL.SN }]}>
                      {i + 1}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.lCell, { width: COL.NAME }]}
                    >
                      {item.name || "-"}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.lCell, { width: COL.COMP }]}
                    >
                      {item.composition || "-"}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.lCell, { width: COL.SPEC }]}
                    >
                      {item.specification || item.category || "-"}
                    </Text>
                    <Text style={[S.cell, S.bCell, { width: COL.PACK }]}>
                      {item.packSize || "-"}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.rCell, { width: COL.MRP }]}
                    >
                      {fmt2(item.mrp)}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.rCell, { width: COL.RATE }]}
                    >
                      {fmt2(item.purchasePrice)}
                    </Text>
                    <Text style={[S.cell, S.bCell, { width: COL.QTY }]}>
                      {Number(item.quantity || 0)}
                    </Text>
                    <Text style={[S.cell, S.bCell, { width: COL.EXPIRY }]}>
                      {item.expiryDate || "-"}
                    </Text>
                    <Text style={[S.cell, S.bCell, { width: COL.CASELOT }]}>
                      {Number(item.caseLot || 0)}
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.rCell, { width: COL.AMOUNT }]}
                    >
                      {fmt2(taxable)}
                    </Text>
                    <Text style={[S.cell, S.bCell, { width: COL.GST }]}>
                      {gstPct}%
                    </Text>
                    <Text
                      style={[S.cell, S.bCell, S.rCell, { width: COL.GST_AMT }]}
                    >
                      {fmt2(gstAmt)}
                    </Text>

                    {hasCGST && (
                      <>
                        <Text style={[S.cell, S.bCell, { width: COL.CGST_R }]}>
                          {cgstPct > 0 ? `${cgstPct}%` : ""}
                        </Text>
                        <Text
                          style={[
                            S.cell,
                            S.bCell,
                            S.rCell,
                            { width: COL.CGST_A },
                          ]}
                        >
                          {cgstAmt > 0 ? fmt2(cgstAmt) : ""}
                        </Text>
                      </>
                    )}
                    {hasSGST && (
                      <>
                        <Text style={[S.cell, S.bCell, { width: COL.SGST_R }]}>
                          {sgstPct > 0 ? `${sgstPct}%` : ""}
                        </Text>
                        <Text
                          style={[
                            S.cell,
                            S.bCell,
                            S.rCell,
                            { width: COL.SGST_A },
                          ]}
                        >
                          {sgstAmt > 0 ? fmt2(sgstAmt) : ""}
                        </Text>
                      </>
                    )}
                    {hasIGST && (
                      <>
                        <Text style={[S.cell, S.bCell, { width: COL.IGST_R }]}>
                          {igstPct > 0 ? `${igstPct}%` : ""}
                        </Text>
                        <Text
                          style={[
                            S.cell,
                            S.bCell,
                            S.rCell,
                            { width: COL.IGST_A },
                          ]}
                        >
                          {igstAmt > 0 ? fmt2(igstAmt) : ""}
                        </Text>
                      </>
                    )}

                    <Text
                      style={[
                        S.cell,
                        S.bCell,
                        S.rCell,
                        S.noR,
                        { width: COL.TOTAL, fontWeight: 700 },
                      ]}
                    >
                      {fmt2(totalAmt)}
                    </Text>
                  </View>
                );
              })}

              {/* Grand Total Row */}
              <View style={[S.tRow, S.grandRow, { borderBottomWidth: 0 }]}>
                <Text
                  style={[
                    S.cell,
                    S.bCell,
                    S.lCell,
                    { width: labelSpan, fontWeight: 700 },
                  ]}
                >
                  Grand Total
                </Text>
                <Text
                  style={[
                    S.cell,
                    S.bCell,
                    S.rCell,
                    { width: COL.AMOUNT, fontWeight: 700 },
                  ]}
                >
                  {fmt2(grandTaxable)}
                </Text>
                <Text style={[S.cell, S.bCell, { width: COL.GST }]} />
                <Text
                  style={[
                    S.cell,
                    S.bCell,
                    S.rCell,
                    { width: COL.GST_AMT, fontWeight: 700 },
                  ]}
                >
                  {fmt2(grandGST)}
                </Text>

                {hasCGST && (
                  <>
                    <Text style={[S.cell, S.bCell, { width: COL.CGST_R }]} />
                    <Text
                      style={[
                        S.cell,
                        S.bCell,
                        S.rCell,
                        { width: COL.CGST_A, fontWeight: 700 },
                      ]}
                    >
                      {fmt2(grandCGST)}
                    </Text>
                  </>
                )}
                {hasSGST && (
                  <>
                    <Text style={[S.cell, S.bCell, { width: COL.SGST_R }]} />
                    <Text
                      style={[
                        S.cell,
                        S.bCell,
                        S.rCell,
                        { width: COL.SGST_A, fontWeight: 700 },
                      ]}
                    >
                      {fmt2(grandSGST)}
                    </Text>
                  </>
                )}
                {hasIGST && (
                  <>
                    <Text style={[S.cell, S.bCell, { width: COL.IGST_R }]} />
                    <Text
                      style={[
                        S.cell,
                        S.bCell,
                        S.rCell,
                        { width: COL.IGST_A, fontWeight: 700 },
                      ]}
                    >
                      {fmt2(grandIGST)}
                    </Text>
                  </>
                )}

                <Text
                  style={[
                    S.cell,
                    S.bCell,
                    S.rCell,
                    S.noR,
                    { width: COL.TOTAL, fontWeight: 700 },
                  ]}
                >
                  {fmt2(grandTotal)}
                </Text>
              </View>
            </View>
          </View>

          {/* ══ PO VALUE IN WORDS + FINAL AMOUNT ══ */}
          <View style={S.summarySection}>
            <View style={S.wordsBlock}>
              <Text style={S.wordsLabel}>PO value (in words)</Text>
              <Text style={S.colon}> : </Text>
              <Text style={S.wordsVal}>{numberToWords(data.finalAmount)}</Text>
            </View>
            <View style={S.amtBlock}>
              <Text style={S.amtLabel}>Final Amount : </Text>
              <Text style={S.amtVal}>{fmt2(data.finalAmount)}</Text>
            </View>
          </View>

          {/* ══ PAYMENT TERMS (single line) ══ */}
          <View style={S.paymentSection}>
            <Text style={S.paymentLabel}>PAYMENT TERMS</Text>
            <Text style={S.colon}> : </Text>
            <Text style={S.paymentVal}>{data.paymentTerms || "-"}</Text>
          </View>

          {/* ══ TERMS & CONDITIONS ══ */}
          <View style={S.termsSection}>
            <Text style={S.termsLabel}>TERMS & CONDITIONS</Text>
            <Text style={S.termsVal}>
              {"1. The price(s) mentioned below is inclusive of all taxes.\n"}
              {
                "2. The goods commodities must be supplied within due date otherwise, penalty shall be levied as per desired rate/percentage.\n"
              }
              {
                "3. Goods/commodities supplied must be identical as specified. Or similar to sample provided by manufacturer.\n"
              }
              {
                "4. The firm reserves the right to refuse that acceptance of delivery; if good(s) is/are found of inferior quality.\n"
              }
              {
                "5. A copy of this order form should be enclosed with the bill/invoice, otherwise payment will be held."
              }
            </Text>
          </View>

          {/* ══ ACCEPTANCE ══ */}
          <View style={S.signSection}>
            <Text style={S.signText}>
              {
                "I/We(vendor) have to read and understood aforesaid and overleaf terms and conditions\nand have accepted the Purchase order on the side terms and conditions."
              }
            </Text>
          </View>

          {/* ══ AUTHORIZED SIGNATURE ══ */}
          <View style={S.signSectionBottom}>
            <Text style={S.signFor}>For MANMED HEALTH PRIVATE LIMITED</Text>
            <Text style={S.signAuth}>Authorized Signatory : </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
