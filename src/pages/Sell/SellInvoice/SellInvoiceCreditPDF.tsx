import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import logo from "../../../logo/logo_light.png";

const formatDate = (dateInput: any) => {
  if (
    !dateInput ||
    dateInput === "" ||
    dateInput === "null" ||
    dateInput === undefined
  )
    return "-";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "-";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return "-";
  }
};

const numberToWords = (num: any): string => {
  const amount = Number(num);
  if (isNaN(amount) || amount === 0) return " :- Zero rupees only.";

  const a = [
    "",
    "One ",
    "Two ",
    "Three ",
    "Four ",
    "Five ",
    "Six ",
    "Seven ",
    "Eight ",
    "Nine ",
    "Ten ",
    "Eleven ",
    "Twelve ",
    "Thirteen ",
    "Fourteen ",
    "Fifteen ",
    "Sixteen ",
    "Seventeen ",
    "Eighteen ",
    "Nineteen ",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const inWords = (n: number): string => {
    let str = "";
    if (n >= 10000000) {
      str += inWords(Math.floor(n / 10000000)) + "Crore ";
      n %= 10000000;
    }
    if (n >= 100000) {
      str += inWords(Math.floor(n / 100000)) + "Lakh ";
      n %= 100000;
    }
    if (n >= 1000) {
      str += inWords(Math.floor(n / 1000)) + "Thousand ";
      n %= 1000;
    }
    if (n >= 100) {
      str += inWords(Math.floor(n / 100)) + "Hundred ";
      n %= 100;
    }
    if (n > 0) {
      if (n < 20) str += a[n];
      else {
        str += b[Math.floor(n / 10)];
        if (n % 10 > 0) str += " " + a[n % 10];
      }
    }
    return str;
  };

  const whole = Math.floor(amount);
  const fraction = Math.round((amount - whole) * 100);

  let result = inWords(whole).trim();
  if (fraction > 0) {
    result += " and " + inWords(fraction).trim() + " Paisa";
  }
  return ` :- ${result} rupees only.`;
};

const styles = StyleSheet.create({
  page: {
    padding: 10,
    fontSize: 8,

    backgroundColor: "#fff",
    height: "100%",
  },
  container: {
    border: "1px solid #000",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
  // Header
  headerRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
  },
  companyCol: {
    width: "30.95%",
    padding: 5,
    borderRight: "1px solid #000",
  },
  rightSideContainer: {
    width: "69.05%",
  },
  titleBox: {
    height: 28,
    justifyContent: "center",
    alignItems: "center",
    borderBottom: "1px solid #000",
  },
  titleText: {
    fontSize: 13,
    fontWeight: "bold",
    // letterSpacing: 1,
  },
  splitRow: {
    flexDirection: "row",
  },
  metaCol: {
    width: "59.9%",
    padding: 5,
    borderRight: "1px solid #000",
  },
  partyCol: {
    width: "40.1%",
    padding: 5,
  },
  logo: {
    width: 50,
    height: 28,
    alignSelf: "center",
    marginBottom: 3,
  },
  companyName: {
    fontSize: 9,
    fontWeight: "bold",
    marginBottom: 2,
  },
  companyDetail: {
    fontSize: 7.2,
    lineHeight: 1.25,
    marginBottom: 1,
  },
  bold: { fontWeight: "bold" },

  // Meta Settings
  metaLine: {
    flexDirection: "row",
    marginBottom: 2.5,
  },
  metaLabel: {
    fontWeight: "bold",
    fontSize: 8,
  },
  metaValue: {
    fontSize: 8,
    marginLeft: 2,
  },
  noteText: {
    fontSize: 7,
    marginTop: 6,
    lineHeight: 1.2,
  },

  // Party Settings
  partyName: {
    fontSize: 8.5,
    fontWeight: "bold",
    marginBottom: 3,
  },
  partyAddr: {
    fontSize: 7.5,
    marginBottom: 3,
    lineHeight: 1.2,
  },
  partyRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  partyLabel: {
    fontWeight: "bold",
    fontSize: 8,
  },
  partyValue: {
    fontSize: 8,
  },

  // Table Setup
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#D9E9F7",
    borderBottom: "1px solid #000",
    minHeight: 18,
    alignItems: "center",
  },
  headerCell: {
    fontSize: 8,
    fontWeight: "bold",
    borderRight: "1px solid #000",
    height: "100%",
    padding: 2,
    textAlign: "center",
    justifyContent: "center",
  },
  itemsContainer: {
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    minHeight: 15,
    alignItems: "center",
  },
  cell: {
    fontSize: 8,
    borderRight: "1px solid #000",
    height: "100%",
    padding: 2,
    justifyContent: "center",
  },
  lastCell: {
    borderRightWidth: 0,
  },

  // Column Widths
  colSN: { width: "3.5%" },
  colHSN: { width: "6.5%" },
  colProd: { width: "15%" },
  colPack: { width: "6.25%" },
  colQty: { width: "6.25%" },
  colFree: { width: "6.25%" },
  colBatch: { width: "6.25%" },
  colMfg: { width: "5.25%" },
  colExp: { width: "5.25%" },
  colMRP: { width: "6.25%" },
  colRate: { width: "6.25%" },
  colDis: { width: "5.25%" },
  colSGST: { width: "5.25%" },
  colCGST: { width: "5%" },
  colIGST: { width: "10.25%" },
  colVal: { width: "6.25%" },
  colNet: { width: "6.25%" },

  // Filler View for extending table
  fillerColumn: {
    height: "100%",
    borderRight: "1px solid #000",
  },

  // Footer
  footerArea: {
    borderTop: "1px solid #000",
  },
  footerBody: {
    flexDirection: "row",
  },
  footerLeftCol: {
    width: "66.1%",
    borderRight: "1px solid #000",
  },
  footerRightCol: {
    width: "33.9%",
  },
  gstHeader: {
    flexDirection: "row",
    backgroundColor: "#D9E9F7",
    borderBottom: "1px solid #000",
    height: 16,
    alignItems: "center",
  },
  gstRow: {
    flexDirection: "row",
    height: 16,
    alignItems: "center",
  },
  gstRowTotal: {
    flexDirection: "row",
    borderTop: "1px solid #000",
    borderBottom: "1px solid #000",
    height: 16,
    alignItems: "center",
  },
  gstCell: {
    fontSize: 8,
    borderRight: "1px solid #000",
    padding: 2,
    textAlign: "center",
    justifyContent: "center",
    height: "100%",
  },
  gstCellCLASS: { width: "15%" },
  gstCellSUB: { width: "22.5%" },
  gstCellSCH: { width: "9.4%" },
  gstCellDIS: { width: "9.4%" },
  gstCellSGST: { width: "9.4%" },
  gstCellCGST: { width: "9.4%" },
  gstCellEMPTY: { width: "25%", borderRightWidth: 0 },

  countsBox: {
    paddingLeft: 5,
    justifyContent: "center",
  },
  countsText: {
    fontSize: 8.5,
    marginBottom: 2,
  },
  leftBottomBox: {
    padding: 6,
    borderBottom: "1px solid #000",
  },
  termsSignatoryRow: {
    flexDirection: "row",
  },
  termsBox: {
    width: "50%",
    padding: 5,
    borderRight: "1px solid #000",
  },
  signatoryBox: {
    width: "50%",
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  taxStackRow: {
    flexDirection: "row",
    height: 16,
    borderBottom: "1px solid #000",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  taxStackLabel: {
    width: "45%",
    fontSize: 8.5,
    paddingLeft: 6,
    fontWeight: "bold",
  },
  taxStackVal: {
    width: "55%",
    fontSize: 8.5,
    textAlign: "right",
    paddingRight: 6,
  },
  breakdownRow: {
    flexDirection: "row",
    height: 16,
    alignItems: "center",
  },
  breakdownLabel: {
    width: "50%",
    fontSize: 8.5,
    paddingLeft: 6,
    height: "100%",
    paddingTop: 3,
  },
  breakdownVal: {
    width: "50%",
    fontSize: 8.5,
    textAlign: "right",
    paddingRight: 6,
  },
  grandTotalBox: {
    backgroundColor: "#D9E9F7",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 10,
  },
  grandTotalVal: {
    fontSize: 12,
    fontWeight: "bold",
  },
  finalRow: {
    padding: 6,
    borderTop: "1px solid #000",
  },
  textRight: { textAlign: "right" },
  textCenter: { textAlign: "center" },
  boldText: { fontWeight: "bold" },
  watermarkContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  watermarkText: {
    fontSize: 100,
    color: "red",
    opacity: 0.2,
    transform: "rotate(-45deg)",
    fontWeight: "bold",
  },
});

// UP state pincode prefixes
const UP_PINCODE_PREFIXES = [
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
];

const isIntraState = (customerPincode: string) => {
  if (!customerPincode) return false;
  const prefix = String(customerPincode).trim().substring(0, 2);
  return UP_PINCODE_PREFIXES.includes(prefix);
};

const SellInvoiceCreditPDF = ({ data }: { data: any }) => {
  const items = data.items || [];
  const subtotal = Number(data.subtotal || 0);
  const taxAmount = Number(data.taxAmount || 0);
  const finalAmount = Math.round(
    Number(data.finalAmount || subtotal + taxAmount),
  );
  const roundOff = (finalAmount - (subtotal + taxAmount)).toFixed(2);

  const gstClasses = [
    { name: "GST 5.00%", rate: 5 },
    { name: "GST 12.00%", rate: 12 },
    { name: "GST 18.00%", rate: 18 },
    { name: "GST 28.00%", rate: 28 },
  ].map((cls) => {
    const clsItems = items.filter(
      (i: any) => Number(i.gstRate || 0) === cls.rate,
    );
    const st = clsItems.reduce(
      (acc: number, i: any) => acc + Number(i.quantity) * Number(i.sellPrice),
      0,
    );
    const tx = clsItems.reduce(
      (acc: number, i: any) => acc + Number(i.gstAmount),
      0,
    );
    return {
      ...cls,
      subtotal: st.toFixed(2),
      scheme: "0.00",
      discount: "0.00",
      sgst: (tx / 2).toFixed(2),
      cgst: (tx / 2).toFixed(2),
      igst: tx,
    };
  });

  const totalQty = items.reduce(
    (acc: number, i: any) => acc + Number(i.quantity),
    0,
  );

  const isVal = isIntraState(data?.customerInfo?.pincode ?? "");

  console.log(isVal);

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {data.status === "CANCELLED" && (
          <View style={styles.watermarkContainer} fixed>
            <Text style={styles.watermarkText}>CANCELLED</Text>
          </View>
        )}
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.companyCol}>
              <Image src={logo} style={styles.logo} />
              <Text style={styles.companyName}>MANMED HEALTH PVT. LTD.</Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>Registred Office: </Text>H. No.A-29,
                Ground Floor, H-1 Block B, Sector-Pi/2,Alpha, Greater
                Noida,Noida,Gautam Buddha Nagar-201310,Uttar Pradesh
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>Warehouse Address: </Text>
                {data.companyInfo.address}
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>Contact No.: </Text>7703070895,
                9310337574
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>Email Id: </Text>
                purchase@manmedhealth.com, contact@manmedhealth.com
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>GSTIN No.: </Text>
                {data.companyInfo.gstin}
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>CIN No.: </Text>
                {data.companyInfo.cin}
              </Text>
              <Text style={styles.companyDetail}>
                <Text style={styles.bold}>DL No.: </Text>
                {data.companyInfo.dlNo1}, {data.companyInfo.dlNo2}
              </Text>
            </View>
            <View style={styles.rightSideContainer}>
              <View style={styles.titleBox}>
                <Text style={styles.titleText}>GST INVOICE CREDIT</Text>
              </View>
              <View style={styles.splitRow}>
                <View style={styles.metaCol}>
                  <View style={styles.metaLine}>
                    <View style={{ width: "60%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>Invoice No. </Text>
                      <Text style={styles.metaValue}>
                        {data.sellOrderNumber}
                      </Text>
                    </View>
                    <View style={{ width: "40%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>Invoice Date:- </Text>
                      <Text style={styles.metaValue}>
                        {formatDate(data.sellDate)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.metaLine}>
                    <View style={{ width: "60%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>Order No. -</Text>
                    </View>
                    <View style={{ width: "40%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>Order Date:- </Text>
                      <Text style={styles.metaValue}>
                        {formatDate(data.sellDate)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.metaLine}>
                    <View style={{ width: "60%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>L.R. NO:- </Text>
                      <Text style={styles.metaValue}>{data.lrNo}</Text>
                    </View>
                    <View style={{ width: "40%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>L.R. Date</Text>
                      <Text style={styles.metaValue}>
                        {formatDate(data.lrDate)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.metaLine}>
                    <Text style={styles.metaLabel}>Cases:- </Text>
                    <Text style={styles.metaValue}>{data.noOfCases}</Text>
                  </View>
                  <View style={styles.metaLine}>
                    <Text style={styles.metaLabel}>Transport :- </Text>
                    <Text style={styles.metaValue}>{data.transportation}</Text>
                  </View>
                  <View style={styles.metaLine}>
                    <View style={{ width: "60%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>
                        Issue Date & Time :-{" "}
                      </Text>
                      <Text style={styles.metaValue}>
                        {formatDate(data.sellDate)} &{" "}
                        {new Date(data.sellDate).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </Text>
                    </View>
                    <View style={{ width: "40%", flexDirection: "row" }}>
                      <Text style={styles.metaLabel}>Delivery :- </Text>
                      <Text style={styles.metaValue}>-</Text>
                    </View>
                  </View>
                  <View style={styles.metaLine}>
                    <Text style={styles.metaLabel}>Eway Bill No :- </Text>
                    <Text style={styles.metaValue}>{data.eWayBillNo}</Text>
                  </View>
                  <Text style={styles.noteText}>
                    <Text style={styles.bold}>NOTE:- </Text>
                    {data.note}
                  </Text>
                </View>
                <View style={styles.partyCol}>
                  <Text style={styles.partyName}>
                    Party Name : {data.customerInfo.name}
                  </Text>
                  <Text style={styles.partyAddr}>
                    {data.customerInfo.address}
                  </Text>
                  <View style={styles.partyRow}>
                    <Text style={styles.partyLabel}>GSTIN / PAN: </Text>
                    <Text style={styles.partyValue}>
                      {[data.customerInfo.gstin, data.customerInfo.panNo]
                        .filter(Boolean)
                        .join(" / ") || "-"}
                    </Text>
                  </View>
                  <View style={styles.partyRow}>
                    <Text style={styles.partyLabel}>D.L No. : </Text>
                    <Text style={styles.partyValue}>
                      {(data.customerInfo as any).drugLicenseNo ||
                        (data.customerInfo as any).dlNo ||
                        "-"}
                    </Text>
                  </View>
                  <View style={styles.partyRow}>
                    <Text style={styles.partyLabel}>Phone: </Text>
                    <Text style={styles.partyValue}>
                      {data.customerInfo.phone}
                    </Text>
                  </View>
                  <View style={styles.partyRow}>
                    <Text style={styles.partyLabel}>Delivery Att: </Text>
                    <View
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        flexWrap: "wrap",
                      }}
                    >
                      <Text style={styles.partyValue}>
                        {data.deliveryInfo?.address ||
                          data.customerInfo.address}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, styles.colSN]}>S.No.</Text>
            <Text style={[styles.headerCell, styles.colHSN]}>HSN</Text>
            <Text style={[styles.headerCell, styles.colProd]}>
              Product Name
            </Text>
            <Text style={[styles.headerCell, styles.colPack]}>Pack Size</Text>
            <Text style={[styles.headerCell, styles.colQty]}>Qty.</Text>
            <Text style={[styles.headerCell, styles.colFree]}>Free</Text>
            <Text style={[styles.headerCell, styles.colBatch]}>Batch</Text>
            <Text style={[styles.headerCell, styles.colMfg]}>Mfg.</Text>
            <Text style={[styles.headerCell, styles.colExp]}>Exp.</Text>
            <Text style={[styles.headerCell, styles.colMRP]}>MRP</Text>
            <Text style={[styles.headerCell, styles.colRate]}>Rate</Text>
            <Text style={[styles.headerCell, styles.colDis]}>Dis.</Text>
            {isVal ? (
              <>
                <Text style={[styles.headerCell, styles.colSGST]}>SGST</Text>
                <Text style={[styles.headerCell, styles.colCGST]}>CGST</Text>
              </>
            ) : (
              <Text style={[styles.headerCell, styles.colIGST]}>IGST</Text>
            )}
            <Text style={[styles.headerCell, styles.colVal]}>Value</Text>
            <Text style={[styles.headerCell, styles.colNet, styles.lastCell]}>
              Net Amount
            </Text>
          </View>

          {/* Item Container for Flex Growth */}
          <View style={styles.itemsContainer}>
            {items.map((item: any, i: number) => {
              const mfg = item.manufacturingDate
                ? formatDate(item.manufacturingDate)
                    .split("-")
                    .slice(1)
                    .map((p, i) => (i === 1 ? p.slice(-2) : p))
                    .join("/")
                : "-";
              const exp = item.expiryDate
                ? formatDate(item.expiryDate)
                    .split("-")
                    .slice(1)
                    .map((p, i) => (i === 1 ? p.slice(-2) : p))
                    .join("/")
                : "-";
              return (
                <View key={i} style={styles.row}>
                  <Text style={[styles.cell, styles.colSN, styles.textCenter]}>
                    {i + 1}
                  </Text>
                  <Text
                    style={[
                      styles.cell,
                      styles.colHSN,
                      styles.textCenter,
                      styles.boldText,
                    ]}
                  >
                    {item.hsn || "-"}
                  </Text>
                  <Text style={[styles.cell, styles.colProd]}>
                    {item.name} ({item.category})
                  </Text>
                  <Text
                    style={[styles.cell, styles.colPack, styles.textCenter]}
                  >
                    {item.packSize}
                  </Text>
                  <Text style={[styles.cell, styles.colQty, styles.textCenter]}>
                    {item.quantity}
                  </Text>
                  <Text
                    style={[styles.cell, styles.colFree, styles.textCenter]}
                  >
                    {item.freeQuantity || 0}
                  </Text>
                  <Text
                    style={[styles.cell, styles.colBatch, styles.textCenter]}
                  >
                    {item.batchNumber}
                  </Text>
                  <Text style={[styles.cell, styles.colMfg, styles.textCenter]}>
                    {mfg}
                  </Text>
                  <Text style={[styles.cell, styles.colExp, styles.textCenter]}>
                    {exp}
                  </Text>
                  <Text style={[styles.cell, styles.colMRP, styles.textCenter]}>
                    {Number(item.mrp || 0).toFixed(2)}
                  </Text>
                  <Text
                    style={[styles.cell, styles.colRate, styles.textCenter]}
                  >
                    {Number(item.sellPrice || 0).toFixed(2)}
                  </Text>
                  <Text style={[styles.cell, styles.colDis, styles.textCenter]}>
                    0
                  </Text>

                  {/* CGST / SGST / IGST */}
                  {(() => {
                    const gstRate = Number(item.gstRate) || 0;

                    const cgstRate = isVal ? gstRate / 2 : 0;
                    const sgstRate = isVal ? gstRate / 2 : 0;
                    const igstRate = !isVal ? gstRate : 0;

                    return (
                      <>
                        {isVal ? (
                          <>
                            <Text
                              style={[
                                styles.cell,
                                styles.colSGST,
                                styles.textCenter,
                              ]}
                            >
                              {sgstRate.toFixed(2)}
                            </Text>
                            <Text
                              style={[
                                styles.cell,
                                styles.colCGST,
                                styles.textCenter,
                              ]}
                            >
                              {cgstRate.toFixed(2)}
                            </Text>
                          </>
                        ) : (
                          <Text
                            style={[
                              styles.cell,
                              styles.colIGST,
                              styles.textCenter,
                            ]}
                          >
                            {igstRate > 0 ? `${igstRate}` : ""}
                          </Text>
                        )}
                      </>
                    );
                  })()}
                  <Text style={[styles.cell, styles.colVal, styles.textCenter]}>
                    {Number(item.gstAmount || 0).toFixed(2)}
                  </Text>
                  <Text
                    style={[
                      styles.cell,
                      styles.colNet,
                      styles.textCenter,
                      styles.lastCell,
                    ]}
                  >
                    {Number(item.totalPrice || 0).toFixed(2)}
                  </Text>
                </View>
              );
            })}
            {/* Filler row to extend the table borders to the bottom */}
            <View style={{ flexGrow: 1, flexDirection: "row" }}>
              <View style={[styles.fillerColumn, styles.colSN]} />
              <View style={[styles.fillerColumn, styles.colHSN]} />
              <View style={[styles.fillerColumn, styles.colProd]} />
              <View style={[styles.fillerColumn, styles.colPack]} />
              <View style={[styles.fillerColumn, styles.colQty]} />
              <View style={[styles.fillerColumn, styles.colFree]} />
              <View style={[styles.fillerColumn, styles.colBatch]} />
              <View style={[styles.fillerColumn, styles.colMfg]} />
              <View style={[styles.fillerColumn, styles.colExp]} />
              <View style={[styles.fillerColumn, styles.colMRP]} />
              <View style={[styles.fillerColumn, styles.colRate]} />
              <View style={[styles.fillerColumn, styles.colDis]} />
              {isVal ? (
                <>
                  <View style={[styles.fillerColumn, styles.colSGST]} />
                  <View style={[styles.fillerColumn, styles.colCGST]} />
                </>
              ) : (
                <View style={[styles.fillerColumn, styles.colIGST]} />
              )}
              <View style={[styles.fillerColumn, styles.colVal]} />
              <View style={[styles.colNet]} />
            </View>
          </View>

          {/* Footer Section */}
          <View style={styles.footerArea}>
            <View style={styles.footerBody}>
              <View style={styles.footerLeftCol}>
                <View style={styles.gstHeader}>
                  <Text
                    style={[
                      styles.gstCell,
                      styles.gstCellCLASS,
                      styles.boldText,
                    ]}
                  >
                    CLASS
                  </Text>
                  <Text
                    style={[styles.gstCell, styles.gstCellSUB, styles.boldText]}
                  >
                    SUB TOTAL
                  </Text>
                  <Text
                    style={[styles.gstCell, styles.gstCellSCH, styles.boldText]}
                  >
                    SCHEME
                  </Text>
                  <Text
                    style={[styles.gstCell, styles.gstCellDIS, styles.boldText]}
                  >
                    DISCOUNT
                  </Text>
                  {isVal ? (
                    <>
                      <Text
                        style={[
                          styles.gstCell,
                          styles.gstCellSGST,
                          styles.boldText,
                        ]}
                      >
                        SGST
                      </Text>
                      <Text
                        style={[
                          styles.gstCell,
                          styles.gstCellCGST,
                          styles.boldText,
                        ]}
                      >
                        CGST
                      </Text>
                    </>
                  ) : (
                    <Text
                      style={[
                        styles.gstCell,
                        styles.gstCellCGST,
                        styles.boldText,
                      ]}
                    >
                      IGST
                    </Text>
                  )}

                  <View style={styles.gstCellEMPTY}></View>
                </View>
                {gstClasses.map((cls, i) => (
                  <View key={i} style={styles.gstRow}>
                    <Text style={[styles.gstCell, styles.gstCellCLASS]}>
                      {cls.name}
                    </Text>
                    <Text style={[styles.gstCell, styles.gstCellSUB]}>
                      {cls.subtotal}
                    </Text>
                    <Text style={[styles.gstCell, styles.gstCellSCH]}>
                      {cls.scheme}
                    </Text>
                    <Text style={[styles.gstCell, styles.gstCellDIS]}>
                      {cls.discount}
                    </Text>
                    {isVal ? (
                      <>
                        <Text style={[styles.gstCell, styles.gstCellSGST]}>
                          {cls.sgst}
                        </Text>
                        <Text style={[styles.gstCell, styles.gstCellCGST]}>
                          {cls.cgst}
                        </Text>
                      </>
                    ) : (
                      <Text style={[styles.gstCell, styles.gstCellCGST]}>
                        {cls.igst}
                      </Text>
                    )}

                    <View style={[styles.gstCellEMPTY, styles.countsBox]}>
                      {i === 0 && (
                        <Text style={styles.countsText}>
                          TOTAL ITEMS :- {items.length}
                        </Text>
                      )}
                      {i === 1 && (
                        <Text style={styles.countsText}>
                          TOTAL QTY :- {totalQty}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
                <View style={[styles.gstRowTotal, styles.boldText]}>
                  <Text style={[styles.gstCell, styles.gstCellCLASS]}>
                    TOTAL
                  </Text>
                  <Text style={[styles.gstCell, styles.gstCellSUB]}>
                    {subtotal.toFixed(2)}
                  </Text>
                  <Text style={[styles.gstCell, styles.gstCellSCH]}>0.00</Text>
                  <Text style={[styles.gstCell, styles.gstCellDIS]}>0.00</Text>
                  {isVal ? (
                    <>
                      <Text style={[styles.gstCell, styles.gstCellSGST]}>
                        {(taxAmount / 2).toFixed(2)}
                      </Text>
                      <Text style={[styles.gstCell, styles.gstCellCGST]}>
                        {(taxAmount / 2).toFixed(2)}
                      </Text>
                    </>
                  ) : (
                    <Text style={[styles.gstCell, styles.gstCellCGST]}>
                      {taxAmount.toFixed(2)}
                    </Text>
                  )}

                  <View style={styles.gstCellEMPTY}></View>
                </View>
                <View style={styles.leftBottomBox}>
                  <Text style={styles.boldText}>
                    Invoice Value In Words{numberToWords(finalAmount)}
                  </Text>
                </View>
                <View style={styles.leftBottomBox}>
                  <Text style={[styles.boldText, { marginBottom: 2 }]}>
                    BANK DETAILS
                  </Text>
                  <Text style={{ fontSize: 8 }}>
                    Beneficiary:{" "}
                    {data.selectedBanks &&
                    data.selectedBanks.length > 0 &&
                    data.selectedBanks[0].beneficiary
                      ? data.selectedBanks[0].beneficiary
                      : "-"}
                  </Text>
                  <Text style={{ fontSize: 8 }}>
                    Account No:{" "}
                    {data.selectedBanks &&
                    data.selectedBanks.length > 0 &&
                    data.selectedBanks[0].accountNo
                      ? data.selectedBanks[0].accountNo
                      : "-"}{" "}
                    IFSC:{" "}
                    {data.selectedBanks &&
                    data.selectedBanks.length > 0 &&
                    data.selectedBanks[0].ifsc
                      ? data.selectedBanks[0].ifsc
                      : "-"}{" "}
                    Branch:{" "}
                    {data.selectedBanks &&
                    data.selectedBanks.length > 0 &&
                    data.selectedBanks[0].branch
                      ? data.selectedBanks[0].branch
                      : "-"}
                  </Text>
                </View>
                <View style={styles.termsSignatoryRow}>
                  <View style={styles.termsBox}>
                    <Text
                      style={[
                        styles.boldText,
                        { marginBottom: 3, fontSize: 8 },
                      ]}
                    >
                      TERMS & CONDITIONS
                    </Text>
                    <Text style={{ fontSize: 7.2, marginBottom: 1.5 }}>
                      Goods once sold will not be taken back or exchanged.
                    </Text>
                    <Text style={{ fontSize: 7.2, marginBottom: 1.5 }}>
                      Bills not paid due date will attract 24% interest.
                    </Text>
                    <Text style={{ fontSize: 7.2 }}>
                      All disputes subject to Jurisdication only.
                    </Text>
                  </View>
                  <View style={styles.signatoryBox}>
                    <Text style={{ fontSize: 7.5, marginBottom: 20 }}>
                      FOR MANMED HEALTH PVT.LTD.
                    </Text>
                    <Text style={[styles.boldText, { fontSize: 8.5 }]}>
                      Authorised Signatory
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.footerRightCol}>
                <View style={styles.taxStackRow}>
                  <Text style={styles.taxStackLabel}>TOTAL</Text>
                  <Text style={[styles.taxStackVal, styles.boldText]}>
                    {subtotal.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Disc Amt.</Text>
                  <Text style={styles.breakdownVal}>0.00</Text>
                </View>
                {isVal ? (
                  <>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>CGST Payable</Text>
                      <Text style={styles.breakdownVal}>
                        {(taxAmount / 2).toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>SGST Payable</Text>
                      <Text style={styles.breakdownVal}>
                        {(taxAmount / 2).toFixed(2)}
                      </Text>
                    </View>
                  </>
                ) : (
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>IGST Payable</Text>
                    <Text style={styles.breakdownVal}>
                      {taxAmount.toFixed(2)}
                    </Text>
                  </View>
                )}

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>Round off</Text>
                  <Text style={styles.breakdownVal}>{roundOff}</Text>
                </View>
                <View
                  style={[
                    styles.breakdownRow,
                    { borderBottom: "1px solid #000" },
                  ]}
                >
                  <Text style={styles.breakdownLabel}>CR/DR Note</Text>
                  <Text style={styles.breakdownVal}>0.00</Text>
                </View>
                <View style={styles.grandTotalBox}>
                  <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
                  <Text style={styles.grandTotalVal}>
                    {finalAmount.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.finalRow}>
              <Text style={{ fontSize: 6.8, lineHeight: 1.2 }}>
                I/We(vendor) have to read and understood aforesaid and overleaf
                terms and conditions and have accepted the Invoice order on the
                side terms and conditions.
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default SellInvoiceCreditPDF;
