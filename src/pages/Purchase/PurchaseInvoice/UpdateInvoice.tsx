import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import logo from "../../../logo/logo_light.png";
import numberToWords from "../../../helper/numToWords";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";
import { formatExpiryInMonths } from "../../../helper/dateUtils";

const COL = {
  SN: 26,
  BRAND: 84,
  COMP: 110,
  SPEC: 96,
  PACK: 48,
  MRP: 42,
  RATE: 44,
  QTY: 40,
  EXPIRY: 52,
  CASELOT: 44,
  AMOUNT: 52,
  GST: 38,
  GST_AMOUNT: 56,
  TOTAL: 82,
};

const S = StyleSheet.create({
  page: {
    fontSize: 8.4,
    backgroundColor: "#fff",
    padding: 14,
    color: "#000",
  },
  main: {
    border: "1pt solid #000",
  },
  row: {
    flexDirection: "row",
  },
  topLeft: {
    width: COL.SN + COL.BRAND + COL.COMP + COL.SPEC,
    height: 62,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    alignItems: "center",
    justifyContent: "center",
  },
  topRight: {
    width:
      COL.PACK +
      COL.MRP +
      COL.RATE +
      COL.QTY +
      COL.EXPIRY +
      COL.CASELOT +
      COL.AMOUNT +
      COL.GST +
      COL.GST_AMOUNT +
      COL.TOTAL,
    height: 62,
    borderBottom: "1pt solid #000",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 58,
    height: 36,
    objectFit: "contain",
  },
  logoCaption: {
    fontSize: 8.5,
    marginTop: 1,
  },
  title: {
    fontSize: 16.5,
    fontWeight: 700,
  },
  infoLeft: {
    width: COL.SN + COL.BRAND + COL.COMP + COL.SPEC,
    minHeight: 84,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 5 4 5",
  },
  poBox: {
    width: COL.PACK + COL.MRP + COL.RATE + COL.QTY + COL.EXPIRY,
    minHeight: 84,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 5",
  },
  supplierBox: {
    width: COL.CASELOT + COL.AMOUNT + COL.GST + COL.GST_AMOUNT + COL.TOTAL,
    minHeight: 84,
    borderBottom: "1pt solid #000",
    padding: "5 5",
  },
  companyName: {
    fontSize: 10,
    fontWeight: 700,
    marginBottom: 3,
  },
  line: {
    fontSize: 7.9,
    lineHeight: 1.22,
  },
  lineBold: {
    fontSize: 7.9,
    lineHeight: 1.22,
    fontWeight: 700,
  },
  fieldLine: {
    fontSize: 7.9,
    lineHeight: 1.35,
    fontWeight: 700,
  },
  fieldValue: {
    fontWeight: 400,
  },
  table: {
    width: "100%",
  },
  tRow: {
    flexDirection: "row",
    minHeight: 14,
  },
  noWrapRow: {
    flexDirection: "row",
    minHeight: 14,
  },
  rowOverlap: {
    marginTop: -1,
  },
  headerCell: {
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    backgroundColor: "#d8e6f8",
    padding: "3 2",
    fontSize: 7.8,
    fontWeight: 700,
    textAlign: "center",
  },
  bodyCell: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "4 3",
    minHeight: 16,
  },
  bodyCellText: {
    fontSize: 7.7,
    lineHeight: 1.25,
    textAlign: "center",
  },
  lCell: {
    textAlign: "left",
  },
  rCell: {
    textAlign: "right",
  },
  noRight: {
    borderRightWidth: 0,
  },
  noTop: {
    borderTopWidth: 0,
  },
  dataRow: {
    minHeight: 52,
    alignItems: "stretch",
  },
  blankRow: {
    height: 18,
  },
  totalLabel: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 4",
    fontSize: 8.7,
    fontWeight: 700,
  },
  purchaseSummaryCell: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    fontSize: 8.7,
    fontWeight: 700,
  },
  purchaseSummaryLine: {
    padding: "4 4",
  },
  paymentTermsLine: {
    borderTop: "1pt solid #000",
    padding: "4 4",
  },
  totalCell: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 4",
    fontSize: 8.7,
    fontWeight: 700,
    textAlign: "right",
  },
  sectionTitle: {
    fontSize: 9.2,
    fontWeight: 700,
    marginBottom: 1,
  },
  termsLeft: {
    width:
      COL.SN +
      COL.BRAND +
      COL.COMP +
      COL.SPEC +
      COL.PACK +
      COL.MRP +
      COL.RATE +
      COL.QTY +
      COL.EXPIRY +
      COL.CASELOT,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "3 5",
    minHeight: 52,
  },
  termsText: {
    fontSize: 8,
    lineHeight: 1.2,
  },
  signRight: {
    width: COL.AMOUNT + COL.GST + COL.GST_AMOUNT + COL.TOTAL,
    borderBottom: "1pt solid #000",
    padding: "10 5 3 5",
    minHeight: 52,
  },
  signCompany: {
    fontSize: 8.9,
    marginBottom: 4,
  },
  signAuth: {
    fontSize: 8.9,
  },
  acceptance: {
    minHeight: 14,
    padding: "3 5",
    fontSize: 8.8,
  },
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

const fmt2 = (n: any) => Number(n || 0).toFixed(2);
const fmtDate = (d?: string) => {
  if (!d) return "-";
  if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(d.trim())) return d.trim();
  const date = new Date(d);
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString("en-GB").replace(/\//g, "-");
};
const fmtPONumber = (poNumber?: string) =>
  poNumber
    ? poNumber.replace(/\/0*(\d+)$/, (_, seq) => `/${Number(seq).toString().padStart(3, "0")}`)
    : "-";

const TableHeader = () => (
  <View style={S.tRow}>
    <Text style={[S.headerCell, { width: COL.SN }]}>S.No.</Text>
    <Text style={[S.headerCell, { width: COL.BRAND }]}>Brand Name</Text>
    <Text style={[S.headerCell, { width: COL.COMP }]}>Composition</Text>
    <Text style={[S.headerCell, { width: COL.SPEC }]}>Specification</Text>
    <Text style={[S.headerCell, { width: COL.PACK }]}>Pak Size</Text>
    <Text style={[S.headerCell, { width: COL.MRP }]}>MRP</Text>
    <Text style={[S.headerCell, { width: COL.RATE }]}>Rate</Text>
    <Text style={[S.headerCell, { width: COL.QTY }]}>Qty</Text>
    <Text style={[S.headerCell, { width: COL.EXPIRY }]}>Expiry</Text>
    <Text style={[S.headerCell, { width: COL.CASELOT }]}>Case Lot</Text>
    <Text style={[S.headerCell, { width: COL.AMOUNT }]}>Amount</Text>
    <Text style={[S.headerCell, { width: COL.GST }]}>GST</Text>
    <Text style={[S.headerCell, { width: COL.GST_AMOUNT }]}>GST Amount</Text>
    <Text style={[S.headerCell, S.noRight, { width: COL.TOTAL }]}>
      Total Amount
    </Text>
  </View>
);

const BodyCell = ({
  children,
  width,
  textStyle,
  cellStyle,
}: {
  children?: ReactNode;
  width: number;
  textStyle?: any;
  cellStyle?: any;
}) => (
  <View style={[S.bodyCell, cellStyle, { width }]}>
    <Text style={[S.bodyCellText, textStyle]}>{children}</Text>
  </View>
);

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

  const blankRows = Math.max(0, 3 - data.items.length);
  const companyGstin = data.deliveryInfo?.gstin || "09AATCM5824C1Z7";
  const companyCin = data.deliveryInfo?.cin || "U21001UP2025PTC227613";
  const companyDl = [data.deliveryInfo?.dlNo1, data.deliveryInfo?.dlNo2]
    .filter(Boolean)
    .join(", ");

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={S.page}>
        {data.status === "CANCELLED" && (
          <View style={S.wm}>
            <Text style={S.wmText}>CANCELLED</Text>
          </View>
        )}

        <View style={S.main}>
          <View style={S.row}>
            <View style={S.topLeft}>
              <Image src={logo} style={S.logo} />
              <Text style={S.logoCaption}>ManMed Health</Text>
            </View>
            <View style={S.topRight}>
              <Text style={S.title}>PURCHASE ORDER INVOICE</Text>
            </View>
          </View>

          <View style={S.row}>
            <View style={S.infoLeft}>
              <Text style={S.companyName}>MANMED HEALTH PVT. LTD.</Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Registered Office : </Text>
                H. No.A-29, Ground Floor, H-1 Block B, Sector-Pi/2,
                Alpha, Greater Noida,Noida,Gautam Buddha Nagar-201310,Uttar
                Pradesh
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Warehouse Address : </Text>
                Near MUKHYALAY GATE PHARENDA ROAD, KHASRA NO 444, CHAUPARIYA,
                SADAR, Maharajganj ,Uttar Pradesh ,India-273303
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Contact No. : </Text>
                7703070895, 9310337574
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Email Id : </Text>
                purchase@manmedhealth.com, contact@manmedhealth.com
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>GSTIN No. : </Text>
                {companyGstin}
                <Text style={S.lineBold}> CIN No. : </Text>
                {companyCin}
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>DL No. : </Text>
                {companyDl || "WLF20B2025UP009270, WLF21B2025UP009242"}
              </Text>
            </View>

            <View style={S.poBox}>
              <Text style={S.fieldLine}>
                PO No. :- <Text style={S.fieldValue}>{fmtPONumber(data.purchaseOrderNumber)}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Date :- <Text style={S.fieldValue}>{fmtDate(data.purchaseDate)}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Order No. :- <Text style={S.fieldValue}>{"..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Delivery Date :- <Text style={S.fieldValue}>{data.deliveryDate || (data.items?.find(i => i.deliveryDate)?.deliveryDate ? fmtDate(data.items.find(i => i.deliveryDate)?.deliveryDate) : "...")}</Text>
              </Text>
            </View>

            <View style={S.supplierBox}>
              <Text style={S.fieldLine}>
                Manufacturer Name :- <Text style={S.fieldValue}>{data.supplierInfo?.name || ".........."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Address :- <Text style={S.fieldValue}>{data.supplierInfo?.address || "..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Phone :- <Text style={S.fieldValue}>{data.supplierInfo?.phone || "..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                GSTIN :- <Text style={S.fieldValue}>{data.supplierInfo?.gstin || "..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                D.L.No. :- <Text style={S.fieldValue}>{data.supplierInfo?.dlNo || "..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Email Id :- <Text style={S.fieldValue}>{data.supplierInfo?.email || "..."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Contact Person :- <Text style={S.fieldValue}>{data.supplierInfo?.contactPerson || "..."}</Text>
              </Text>
            </View>
          </View>

          <View style={S.table}>
            <TableHeader />

            {data.items.map((item, i) => {
              return (
                <View
                  key={i}
                  style={i > 0 ? [S.noWrapRow, S.dataRow, S.rowOverlap] : [S.noWrapRow, S.dataRow]}
                  wrap={false}
                >
                  <BodyCell width={COL.SN} cellStyle={i === 0 ? S.noTop : undefined}>
                    {i + 1}
                  </BodyCell>
                  <BodyCell
                    width={COL.BRAND}
                    textStyle={[S.lCell, { fontWeight: 700 }]}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    <Text>{item.name || "-"}</Text>
                  </BodyCell>
                  <BodyCell
                    width={COL.COMP}
                    textStyle={S.lCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {item.composition || item.category || "-"}
                  </BodyCell>
                  <BodyCell
                    width={COL.SPEC}
                    textStyle={S.lCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {item.specification || "-"}
                  </BodyCell>
                  <BodyCell width={COL.PACK} cellStyle={i === 0 ? S.noTop : undefined}>
                    {item.packSize || "-"}
                  </BodyCell>
                  <BodyCell
                    width={COL.MRP}
                    textStyle={S.rCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {fmt2(item.mrp)}
                  </BodyCell>
                  <BodyCell
                    width={COL.RATE}
                    textStyle={S.rCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {fmt2(item.purchasePrice)}
                  </BodyCell>
                  <BodyCell width={COL.QTY} cellStyle={i === 0 ? S.noTop : undefined}>
                    {Number(item.quantity || 0)}
                  </BodyCell>
                  <BodyCell width={COL.EXPIRY} cellStyle={i === 0 ? S.noTop : undefined}>
                    {formatExpiryInMonths(item.expiryDate, (item as any).manufacturingDate) || "-"}
                  </BodyCell>
                  <BodyCell width={COL.CASELOT} cellStyle={i === 0 ? S.noTop : undefined}>
                    {Number(item.caseLot || 0)}
                  </BodyCell>
                  <BodyCell
                    width={COL.AMOUNT}
                    textStyle={S.rCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {fmt2(item.taxableAmount)}
                  </BodyCell>
                  <BodyCell width={COL.GST} cellStyle={i === 0 ? S.noTop : undefined}>
                    {Number(item.gstPercent || 0)}%
                  </BodyCell>
                  <BodyCell
                    width={COL.GST_AMOUNT}
                    textStyle={S.rCell}
                    cellStyle={i === 0 ? S.noTop : undefined}
                  >
                    {fmt2(item.gstAmount)}
                  </BodyCell>
                  <BodyCell
                    width={COL.TOTAL}
                    textStyle={S.rCell}
                    cellStyle={[S.noRight, i === 0 ? S.noTop : undefined]}
                  >
                    {fmt2(item.totalAmount)}
                  </BodyCell>
                </View>
              );
            })}

            {Array.from({ length: blankRows }).map((_, i) => (
              <View
                key={`blank-${i}`}
                style={
                  data.items.length > 0 || i > 0
                    ? [S.tRow, S.blankRow, S.rowOverlap]
                    : [S.tRow, S.blankRow]
                }
                wrap={false}
              >
                <BodyCell
                  width={COL.SN}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.BRAND}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.COMP}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.SPEC}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.PACK}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.MRP}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.RATE}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.QTY}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.EXPIRY}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.CASELOT}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.AMOUNT}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.GST}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.GST_AMOUNT}
                  cellStyle={data.items.length === 0 && i === 0 ? S.noTop : undefined}
                />
                <BodyCell
                  width={COL.TOTAL}
                  cellStyle={[
                    S.noRight,
                    data.items.length === 0 && i === 0 ? S.noTop : undefined,
                  ]}
                />
              </View>
            ))}

            <View style={[S.tRow, S.rowOverlap]} wrap={false}>
              <View
                style={[
                  S.purchaseSummaryCell,
                  {
                    width:
                      COL.SN +
                      COL.BRAND +
                      COL.COMP +
                      COL.SPEC +
                      COL.PACK +
                      COL.MRP +
                      COL.RATE +
                      COL.QTY,
                  },
                ]}
              >
                <Text style={S.purchaseSummaryLine}>
                  Purchase Value In Words:-{" "}
                  <Text style={S.fieldValue}>{numberToWords(data.finalAmount)}</Text>
                </Text>
                <Text style={S.paymentTermsLine}>
                  Payment terms:-{" "}
                  <Text style={S.fieldValue}>{data.paymentTerms || "-"}</Text>
                </Text>
              </View>
              <Text style={[S.totalLabel, { width: COL.EXPIRY + COL.CASELOT }]}>
                Grand Total
              </Text>
              <Text style={[S.totalCell, { width: COL.AMOUNT }]}>
                {fmt2(grandTaxable)}
              </Text>
              <Text style={[S.totalCell, { width: COL.GST }]} />
              <Text style={[S.totalCell, { width: COL.GST_AMOUNT }]}>
                {fmt2(grandGST)}
              </Text>
              <Text style={[S.totalCell, S.noRight, { width: COL.TOTAL }]}>
                {fmt2(grandTotal)}
              </Text>
            </View>
          </View>

          <View style={S.row} wrap={false}>
            <View style={S.termsLeft}>
              <Text style={S.sectionTitle}>TERMS & CONDITIONS</Text>
              <Text style={S.termsText}>
                {"1. The price(s) mentioned above is/are inclusive of all taxes.\n"}
                {
                  "2. The goods commodities must be supplied within due date otherwise, penalty shall be levied as per desired rate/percentage.\n"
                }
                {"3. Goods/commodities supplied must be identical as specified.\n"}
                {
                  "4. The firm reserves the right to refuse that acceptance of delivery; if good(s) is/are found of inferior quality.\n"
                }
                {
                  "5. A copy of this order form should be enclosed with the bill/invoice, otherwise payment will be held."
                }
              </Text>
            </View>
            <View style={S.signRight}>
              <Text style={S.signCompany}>FOR MANMED HEALTH PVT.LTD.</Text>
              <Text style={S.signAuth}>Authorised Signatory</Text>
            </View>
          </View>

          <View style={S.acceptance}>
            <Text>
              I/We(vendor) have read and understood aforesaid and overleaf terms
              and conditions and have accepted the Purchase order on the side
              terms and conditions.
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default InvoicePDF;
