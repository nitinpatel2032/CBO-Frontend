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
import { formatExpiryInMonths, formatMonthYear } from "../../../helper/dateUtils";

const COL = {
  SN: 24,
  BRAND: 78,
  COMP: 88,
  HSN: 42,
  BATCH: 54,
  ITEM: 48,
  MFG: 46,
  EXP: 48,
  PACK: 44,
  MRP: 42,
  RATE: 44,
  QTY: 38,
  AMOUNT: 52,
  GST: 36,
  GST_AMOUNT: 54,
  TOTAL: 76,
};

const S = StyleSheet.create({
  page: {
    fontSize: 8.1,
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
    width: COL.SN + COL.BRAND + COL.COMP + COL.HSN,
    height: 62,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    alignItems: "center",
    justifyContent: "center",
  },
  topRight: {
    width:
      COL.BATCH +
      COL.ITEM +
      COL.MFG +
      COL.EXP +
      COL.PACK +
      COL.MRP +
      COL.RATE +
      COL.QTY +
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
    width: COL.SN + COL.BRAND + COL.COMP + COL.HSN,
    minHeight: 84,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 5 4 5",
  },
  entryBox: {
    width: COL.BATCH + COL.ITEM + COL.MFG + COL.EXP + COL.PACK + COL.MRP,
    minHeight: 84,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 5",
  },
  supplierBox: {
    width: COL.RATE + COL.QTY + COL.AMOUNT + COL.GST + COL.GST_AMOUNT + COL.TOTAL,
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
  dataRow: {
    flexDirection: "row",
    minHeight: 42,
    alignItems: "stretch",
  },
  rowOverlap: {
    marginTop: -1,
  },
  headerCell: {
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    backgroundColor: "#d8e6f8",
    padding: "3 2",
    fontSize: 7.1,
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
    fontSize: 7.1,
    lineHeight: 1.2,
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
  totalLabel: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 4",
    fontSize: 8.4,
    fontWeight: 700,
  },
  totalCell: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "5 4",
    fontSize: 8.4,
    fontWeight: 700,
    textAlign: "right",
  },
  amountWordsCell: {
    borderTop: "1pt solid #000",
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    fontSize: 8.4,
    fontWeight: 700,
  },
  amountWordsLine: {
    padding: "4 4",
  },
  paymentTermsLine: {
    borderTop: "1pt solid #000",
    padding: "4 4",
  },
  termsLeft: {
    width:
      COL.SN +
      COL.BRAND +
      COL.COMP +
      COL.HSN +
      COL.BATCH +
      COL.ITEM +
      COL.MFG +
      COL.EXP +
      COL.PACK +
      COL.MRP +
      COL.RATE +
      COL.QTY,
    borderRight: "1pt solid #000",
    borderBottom: "1pt solid #000",
    padding: "3 5",
    minHeight: 52,
  },
  sectionTitle: {
    fontSize: 9.2,
    fontWeight: 700,
    marginBottom: 1,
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
    <Text style={[S.headerCell, { width: COL.HSN }]}>HSN Code</Text>
    <Text style={[S.headerCell, { width: COL.BATCH }]}>Batch No.</Text>
    <Text style={[S.headerCell, { width: COL.ITEM }]}>Item Code</Text>
    <Text style={[S.headerCell, { width: COL.MFG }]}>Mfg</Text>
    <Text style={[S.headerCell, { width: COL.EXP }]}>Exp</Text>
    <Text style={[S.headerCell, { width: COL.PACK }]}>Pack Size</Text>
    <Text style={[S.headerCell, { width: COL.MRP }]}>MRP</Text>
    <Text style={[S.headerCell, { width: COL.RATE }]}>Rate</Text>
    <Text style={[S.headerCell, { width: COL.QTY }]}>Qty</Text>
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

const PurchaseEntryPDF = ({ data }: { data: PDFPurchaseData }) => {
  const grandTaxable = data.items.reduce(
    (s, i) => s + Number(i.taxableAmount || 0),
    0,
  ) + Number(data.cylinderCharges?.rate || 0);
  const grandGST = data.items.reduce((s, i) => s + Number(i.gstAmount || 0), 0) + Number(data.cylinderCharges?.gstAmount || 0);
  const grandTotal = data.items.reduce(
    (s, i) => s + Number(i.totalAmount || 0),
    0,
  ) + Number(data.cylinderCharges?.totalAmount || 0);
  const companyGstin = data.deliveryInfo?.gstin || "09AATCM5824C1Z7";
  const companyCin = data.deliveryInfo?.cin || "U21001UP2025PTC227613";
  const companyDl = [data.deliveryInfo?.dlNo1, data.deliveryInfo?.dlNo2]
    .filter(Boolean)
    .join(", ");

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={S.page}>
        <View style={S.main}>
          <View style={S.row}>
            <View style={S.topLeft}>
              <Image src={logo} style={S.logo} />
              <Text style={S.logoCaption}>ManMed Health</Text>
            </View>
            <View style={S.topRight}>
              <Text style={S.title}>PURCHASE ENTRY INVOICE</Text>
            </View>
          </View>

          <View style={S.row}>
            <View style={S.infoLeft}>
              <Text style={S.companyName}>MANMED HEALTH PVT. LTD.</Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Registered Office: </Text>
                H. No.A-29, Ground Floor, H-1 Block B, Sector-Pi/2,
                Alpha, Greater Noida,Noida,Gautam Buddha Nagar-201310,Uttar
                Pradesh
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Warehouse Address: </Text>
                Near MUKHYALAY GATE PHARENDA ROAD, KHASRA NO 444, CHAUPARIYA,
                SADAR, Maharajganj ,Uttar Pradesh ,India-273303
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>Contact No.</Text>
                7703070895, 9310337574
              </Text>
              <Text style={S.line}>
                <Text style={S.lineBold}>GSTIN No.: </Text>
                {companyGstin}
                <Text style={S.lineBold}> CIN No.: </Text>
                {companyCin}
                <Text style={S.lineBold}> DL No.1: </Text>
                {companyDl || "WLF20B2025UP009270, WLF21B2025UP009242"}
              </Text>
            </View>

            <View style={S.entryBox}>
              <Text style={S.fieldLine}>
                Entry No. :- <Text style={S.fieldValue}>{data.purchaseEntryNumber || "-"}</Text>
              </Text>
              <Text style={S.fieldLine}>
                PO No. :- <Text style={S.fieldValue}>{fmtPONumber(data.purchaseOrderNumber)}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Entry Date :- <Text style={S.fieldValue}>{fmtDate(data.entryDate)}</Text>
              </Text>
              <Text style={S.fieldLine}>
                PO Date :- <Text style={S.fieldValue}>{fmtDate(data.purchaseDate)}</Text>
              </Text>
              {data.deliveryDate && (
                <Text style={S.fieldLine}>
                  Delivery Date :- <Text style={S.fieldValue}>{fmtDate(data.deliveryDate)}</Text>
                </Text>
              )}
            </View>

            <View style={S.supplierBox}>
              <Text style={S.fieldLine}>
                Manufacturer Name :-{" "}
                <Text style={S.fieldValue}>{data.supplierInfo?.name || ".........."}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Address:- <Text style={S.fieldValue}>{data.supplierInfo?.address || ""}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Phone:<Text style={S.fieldValue}>{data.supplierInfo?.phone || ""}</Text>
              </Text>
              <Text style={S.fieldLine}>
                GSTIN:- <Text style={S.fieldValue}>{data.supplierInfo?.gstin || "............"}</Text>
              </Text>
              <Text style={S.fieldLine}>
                D.L.No. : <Text style={S.fieldValue}>{data.supplierInfo?.dlNo || "............"}</Text>
              </Text>
              <Text style={S.fieldLine}>
                Email:- <Text style={S.fieldValue}>{data.supplierInfo?.email || ""}</Text>
              </Text>
            </View>
          </View>

          <View style={S.table}>
            <TableHeader />

            {data.items.map((item, i) => {
              const topStyle = i === 0 ? S.noTop : undefined;

              return (
                <View
                  key={i}
                  style={i > 0 ? [S.dataRow, S.rowOverlap] : S.dataRow}
                  wrap={false}
                >
                  <BodyCell width={COL.SN} cellStyle={topStyle}>
                    {i + 1}
                  </BodyCell>
                  <BodyCell width={COL.BRAND} textStyle={[S.lCell, { fontWeight: 700 }]} cellStyle={topStyle}>
                    <Text>{item.name || "-"}</Text>
                  </BodyCell>
                  <BodyCell width={COL.COMP} textStyle={S.lCell} cellStyle={topStyle}>
                    {item.composition || item.category || "-"}
                  </BodyCell>
                  <BodyCell width={COL.HSN} cellStyle={topStyle}>
                    {item.hsnCode || "-"}
                  </BodyCell>
                  <BodyCell width={COL.BATCH} cellStyle={topStyle}>
                    <Text>{item.batchNumber || "-"}</Text>
                  </BodyCell>
                  <BodyCell width={COL.ITEM} cellStyle={topStyle}>
                    {item.itemCode || "-"}
                  </BodyCell>
                  <BodyCell width={COL.MFG} cellStyle={topStyle}>
                    {item.manufacturingDate ? formatMonthYear(item.manufacturingDate) : "-"}
                  </BodyCell>
                  <BodyCell width={COL.EXP} cellStyle={topStyle}>
                    {formatExpiryInMonths(item.expiryDate, item.manufacturingDate) || "-"}
                  </BodyCell>
                  <BodyCell width={COL.PACK} cellStyle={topStyle}>
                    {item.packSize || "-"}
                  </BodyCell>
                  <BodyCell width={COL.MRP} textStyle={S.rCell} cellStyle={topStyle}>
                    {fmt2(item.mrp)}
                  </BodyCell>
                  <BodyCell width={COL.RATE} textStyle={S.rCell} cellStyle={topStyle}>
                    {fmt2(item.purchasePrice)}
                  </BodyCell>
                  <BodyCell width={COL.QTY} cellStyle={topStyle}>
                    {Number(item.quantity || 0)}
                  </BodyCell>
                  <BodyCell width={COL.AMOUNT} textStyle={S.rCell} cellStyle={topStyle}>
                    {fmt2(item.taxableAmount)}
                  </BodyCell>
                  <BodyCell width={COL.GST} cellStyle={topStyle}>
                    {Number(item.gstPercent || 0)}%
                  </BodyCell>
                  <BodyCell width={COL.GST_AMOUNT} textStyle={S.rCell} cellStyle={topStyle}>
                    {fmt2(item.gstAmount)}
                  </BodyCell>
                  <BodyCell
                    width={COL.TOTAL}
                    textStyle={S.rCell}
                    cellStyle={[S.noRight, topStyle]}
                  >
                    {fmt2(item.totalAmount)}
                  </BodyCell>
                </View>
              );
            })}

            {Number(data.cylinderCharges?.rate || 0) > 0 && (
              <View style={[S.dataRow, S.rowOverlap]} wrap={false}>
                <BodyCell width={COL.SN}>{data.items.length + 1}</BodyCell>
                <BodyCell width={COL.BRAND} textStyle={[S.lCell, { fontWeight: 700 }]}>Cylinder Charges</BodyCell>
                <BodyCell width={COL.COMP}>-</BodyCell>
                <BodyCell width={COL.HSN}>{data.cylinderCharges?.hsnCode || "-"}</BodyCell>
                <BodyCell width={COL.BATCH}>-</BodyCell>
                <BodyCell width={COL.ITEM}>-</BodyCell>
                <BodyCell width={COL.MFG}>-</BodyCell>
                <BodyCell width={COL.EXP}>-</BodyCell>
                <BodyCell width={COL.PACK}>-</BodyCell>
                <BodyCell width={COL.MRP}>-</BodyCell>
                <BodyCell width={COL.RATE} textStyle={S.rCell}>{fmt2(data.cylinderCharges?.rate || 0)}</BodyCell>
                <BodyCell width={COL.QTY}>-</BodyCell>
                <BodyCell width={COL.AMOUNT} textStyle={S.rCell}>{fmt2(data.cylinderCharges?.rate || 0)}</BodyCell>
                <BodyCell width={COL.GST}>{fmt2(data.cylinderCharges?.gstRate || 0)}%</BodyCell>
                <BodyCell width={COL.GST_AMOUNT} textStyle={S.rCell}>{fmt2(data.cylinderCharges?.gstAmount || 0)}</BodyCell>
                <BodyCell width={COL.TOTAL} textStyle={S.rCell} cellStyle={S.noRight}>{fmt2(data.cylinderCharges?.totalAmount || 0)}</BodyCell>
              </View>
            )}

            <View style={[S.tRow, S.rowOverlap]} wrap={false}>
              <View
                style={[
                  S.amountWordsCell,
                  {
                    width:
                      COL.SN +
                      COL.BRAND +
                      COL.COMP +
                      COL.HSN +
                      COL.BATCH +
                      COL.ITEM +
                      COL.MFG +
                      COL.EXP +
                      COL.PACK +
                      COL.MRP,
                  },
                ]}
              >
                <Text style={S.amountWordsLine}>
                  Purchase Entry Value In Words:-{" "}
                  <Text style={S.fieldValue}>{numberToWords(data.finalAmount)}</Text>
                </Text>
                <Text style={S.paymentTermsLine}>
                  Payment terms:-{" "}
                  <Text style={S.fieldValue}>{data.paymentTerms || "-"}</Text>
                </Text>
              </View>
              <Text style={[S.totalLabel, { width: COL.RATE + COL.QTY }]}>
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
                {"2. Goods received under this entry are subject to verification.\n"}
                {"3. Please quote PO No. and Entry No. in all correspondence."}
              </Text>
            </View>
            <View style={S.signRight}>
              <Text style={S.signCompany}>For MANMED HEALTH PVT. LTD.</Text>
              <Text style={S.signAuth}>Authorised Signatory</Text>
            </View>
          </View>

          <View style={S.acceptance}>
            <Text>
              I/We hereby accept and acknowledge the purchase entry details and
              batch/item information mentioned above.
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default PurchaseEntryPDF;
