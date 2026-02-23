import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";
import { SellPayload } from "./SellInvoice";
import logo from "../../../logo/logo_light.png";

/**
 * Robust Date Formatter to avoid "Invalid Date" issues or crashes
 */
const formatDate = (dateInput: any) => {
    if (!dateInput || dateInput === "" || dateInput === "null" || dateInput === undefined) return "-";
    try {
        const d = new Date(dateInput);
        if (isNaN(d.getTime())) return "-";
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return "-";
    }
};

/**
 * Professional Number to Words (Indian System)
 */
const numberToWords = (num: any): string => {
    const amount = Number(num);
    if (isNaN(amount) || amount === 0) return "Rupees Zero Only";

    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const inWords = (n: number): string => {
        let str = '';
        if (n >= 10000000) {
            str += inWords(Math.floor(n / 10000000)) + 'Crore ';
            n %= 10000000;
        }
        if (n >= 100000) {
            str += inWords(Math.floor(n / 100000)) + 'Lakh ';
            n %= 100000;
        }
        if (n >= 1000) {
            str += inWords(Math.floor(n / 1000)) + 'Thousand ';
            n %= 1000;
        }
        if (n >= 100) {
            str += inWords(Math.floor(n / 100)) + 'Hundred ';
            n %= 100;
        }
        if (n > 0) {
            if (str !== '' && n < 100) str += 'and ';
            if (n < 20) str += a[n];
            else {
                str += b[Math.floor(n / 10)];
                if (n % 10 > 0) str += ' ' + a[n % 10];
            }
        }
        return str;
    };

    const whole = Math.floor(amount);
    const fraction = Math.round((amount - whole) * 100);

    let result = "Rupees " + inWords(whole);
    if (fraction > 0) {
        result += "and " + inWords(fraction) + "Paisa ";
    }
    return result + "Only";
};

const styles = StyleSheet.create({
    page: {
        padding: 15,
        fontSize: 7.5,
        fontFamily: 'Helvetica',
    },
    container: {
        borderWidth: 1,
        borderColor: '#000',
        flexDirection: 'column',
        height: '100%', // Fixed height to fill the A4 page
    },
    // Header
    headerRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#000',
    },
    companyCol: {
        width: '35%',
        padding: 5,
        borderRightWidth: 1,
        borderColor: '#000',
    },
    logo: {
        width: 70,
        height: 35,
        marginBottom: 5,
    },
    companyName: {
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 3,
    },
    companyInfo: {
        fontSize: 6.5,
        marginBottom: 1,
    },
    rightCol: {
        width: '65%',
    },
    titleBox: {
        padding: 3,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderColor: '#000',
    },
    titleText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    subHeaderGrid: {
        flexDirection: 'row',
        flex: 1,
    },
    customerCol: {
        width: '33%',
        padding: 5,
        borderRightWidth: 1,
        borderColor: '#000',
    },
    shipToCol: {
        width: '33%',
        padding: 5,
        borderRightWidth: 1,
        borderColor: '#000',
    },
    metaCol: {
        width: '34%',
        padding: 5,
    },
    labelValue: {
        flexDirection: 'row',
        marginBottom: 1,
    },
    label: { width: '45%', fontWeight: 'bold' },
    value: { width: '55%' },

    // Table
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#f0f0f0',
        borderBottomWidth: 1,
        borderColor: '#000',
        minHeight: 18,
        alignItems: 'stretch',
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#000',
        minHeight: 18,
        alignItems: 'stretch',
    },
    cell: {
        padding: 2,
        borderRightWidth: 0.5,
        borderColor: '#000',
        justifyContent: 'center',
    },
    cellLast: {
        padding: 2,
        justifyContent: 'center',
    },

    // Column Widths
    colSN: { width: '2%', textAlign: 'center' },
    colHSN: { width: '6%', textAlign: 'center' },
    colCode: { width: '6%', textAlign: 'center' },
    colDesc: { width: '13%' },
    colPack: { width: '5%', textAlign: 'center' },
    colBatch: { width: '7%', textAlign: 'center' },
    colMfg: { width: '7%', textAlign: 'center' },
    colExp: { width: '7%', textAlign: 'center' },
    colQty: { width: '4%', textAlign: 'center' },
    colFree: { width: '3%', textAlign: 'center' },
    colMRP: { width: '6%', textAlign: 'right' },
    colRate: { width: '6%', textAlign: 'right' },
    colDisc: { width: '4%', textAlign: 'center' },
    colTaxable: { width: '7%', textAlign: 'right' },
    colCGST: { width: '5%', textAlign: 'center' },
    colSGST: { width: '5%', textAlign: 'center' },
    colTaxAmt: { width: '7%', textAlign: 'right' },

    // Footer
    footerRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#000',
    },
    footerLeft: {
        width: '65%',
        borderRightWidth: 1,
        borderColor: '#000',
        padding: 5,
    },
    footerRight: {
        width: '35%',
        padding: 5,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },
    hsnTable: {
        marginTop: 5,
        borderWidth: 0.5,
        borderColor: '#000',
    },
    hsnHeaderRow: {
        flexDirection: 'row',
        backgroundColor: '#eee',
        borderBottomWidth: 0.5,
        borderColor: '#000',
    },
    hsnDataRow: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderColor: '#000',
    },
    hsnCell: {
        flex: 1,
        padding: 2,
        fontSize: 6.5,
        borderRightWidth: 0.5,
        borderColor: '#000',
    },
    bold: { fontWeight: 'bold' },
    textRight: { textAlign: 'right' },
    textCenter: { textAlign: 'center' },
    // Fill remaining space
    flexGrow: { flexGrow: 1 },
});

const COMPANY_INFO = {
    name: "Manmed Health Pvt. Ltd.",
    registeredOffice: "H. No. A-29, Ground Floor, H-1 Block B, Sector-Pi/2, Alpha, Greater Noida, Noida, Gautam Buddha Nagar - 201310, Uttar Pradesh",
    warehouseAddress: "Near MUKHYALAY GATE PHARENDA ROAD, KHASRA NO 444, CHAUPARIYA, SADAR, Maharajganj, Uttar Pradesh, India, 273303",
    gstin: "09AATCM5824C1Z7",
    cin: "U21001UP2025PTC227613",
    dlNo1: "WLF20B2025UP009270",
    dlNo2: "WLF21B2025UP009242",
    phone: "7703070895",
    email: "contact@manmedhealth.com",
    bankDetails: {
        beneficiary: "MANMED HEALTH PVT.LTD.",
        bankName: "HDFC Bank",
        accountNo: "50200110850560",
        ifsc: "HDFC0001909",
        branch: "Manakpur Chauraha Farendra Road, Maharajganj, U.P- 273303"
    }
};

interface SellInvoicePDFProps {
    data: SellPayload & {
        eWayBillNo?: string;
        eWayBillDate?: string;
        note?: string;
        noOfCases?: string;
        weight?: string;
        lrNo?: string;
        lrDate?: string;
        transportation?: string;
        selectedBanks?: any[];
    };
}

const SellInvoicePDF = ({ data }: SellInvoicePDFProps) => {
    const company = COMPANY_INFO;

    const totalGross = Number(data.subtotal || 0);
    const discAmt = Number(data.discountAmount || 0);
    const totalTax = Number(data.taxAmount || 0);

    // Exact subtotal with taxes and discounts
    const subTotalWithTax = totalGross + totalTax - discAmt;

    // Final Numeric (Integer) Amount - Always floor to decrease
    const finalAmtFormatted = Math.floor(subTotalWithTax);

    // Round Off difference (Always negative or zero)
    const roundOff = finalAmtFormatted - subTotalWithTax;

    // CGST and SGST split for display
    const cgst = totalTax / 2;
    const sgst = totalTax / 2;

    const totalTaxable = data.items.reduce((acc, item) => acc + ((Number(item.quantity) || 0) * (Number(item.sellPrice) || 0)), 0);

    // HSN Grouping
    const hsnMap: Record<string, { taxable: number, tax: number }> = {};
    data.items.forEach(item => {
        const hsn = item.hsn || "NA";
        if (!hsnMap[hsn]) hsnMap[hsn] = { taxable: 0, tax: 0 };
        hsnMap[hsn].taxable += (Number(item.quantity || 0) * Number(item.sellPrice || 0));
        hsnMap[hsn].tax += Number(item.gstAmount || 0);
    });

    return (
        <Document>
            <Page size="A4" orientation="landscape" style={styles.page}>
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.headerRow}>
                        <View style={styles.companyCol}>
                            <Image src={logo} style={styles.logo} />
                            <Text style={styles.companyName}>{company.name}</Text>
                            <Text style={[styles.bold, { fontSize: 7 }]}>Registered Office:</Text>
                            <Text style={styles.companyInfo}>{company.registeredOffice}</Text>
                            <Text style={[styles.bold, { fontSize: 7, marginTop: 3 }]}>Warehouse:</Text>
                            <Text style={styles.companyInfo}>{company.warehouseAddress}</Text>
                            <Text style={[styles.companyInfo, { marginTop: 3 }]}><Text style={styles.bold}>GSTIN:</Text> {company.gstin} | <Text style={styles.bold}>CIN:</Text> {company.cin}</Text>
                            <Text style={styles.companyInfo}><Text style={styles.bold}>DL No:</Text> {company.dlNo1} / {company.dlNo2}</Text>
                            <Text style={styles.companyInfo}><Text style={styles.bold}>Contact No:</Text> {company.phone} | <Text style={styles.bold}>Email Id:</Text> {company.email}</Text>
                        </View>

                        <View style={styles.rightCol}>
                            <View style={styles.titleBox}>
                                <Text style={styles.titleText}>TAX INVOICE</Text>
                            </View>
                            <View style={styles.subHeaderGrid}>
                                <View style={styles.customerCol}>
                                    <Text style={[styles.bold, { textDecoration: 'underline', marginBottom: 2 }]}>Bill To:</Text>
                                    <Text style={[styles.bold, { fontSize: 8.5 }]}>{data.customerInfo.name}</Text>
                                    <Text style={{ marginTop: 2 }}>{data.customerInfo.address}</Text>
                                    <View style={{ marginTop: 3 }}>
                                        <Text><Text style={styles.bold}>GSTIN:</Text> {data.customerInfo.gstin || "N/A"}</Text>
                                        <Text><Text style={styles.bold}>DL NO:</Text> {(data.customerInfo as any).drugLicenseNo || "N/A"}</Text>
                                        <Text><Text style={styles.bold}>Phone:</Text> {data.customerInfo.phone}</Text>
                                    </View>
                                </View>
                                <View style={styles.shipToCol}>
                                    <Text style={[styles.bold, { textDecoration: 'underline', marginBottom: 2 }]}>Ship To:</Text>
                                    <Text style={[styles.bold, { fontSize: 8.5 }]}>{data.customerInfo.name}</Text>
                                    <Text style={{ marginTop: 2 }}>{data.customerInfo.address}</Text>
                                    <View style={{ marginTop: 3 }}>
                                        <Text><Text style={styles.bold}>Contact:</Text> {data.customerInfo.contactPerson}</Text>
                                        <Text><Text style={styles.bold}>Phone:</Text> {data.customerInfo.phone}</Text>
                                    </View>
                                </View>
                                <View style={styles.metaCol}>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>Inv. No:</Text>
                                        <Text style={styles.value}>{data.sellOrderNumber}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>Inv. Date:</Text>
                                        <Text style={styles.value}>{formatDate(data.sellDate)}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>E-Way Bill:</Text>
                                        <Text style={styles.value}>{data.eWayBillNo || "-"}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>E-Way Dt:</Text>
                                        <Text style={styles.value}>{formatDate(data.eWayBillDate)}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>Transport:</Text>
                                        <Text style={styles.value}>{data.transportation || "-"}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>LR No:</Text>
                                        <Text style={styles.value}>{data.lrNo || "-"}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>LR Date:</Text>
                                        <Text style={styles.value}>{formatDate(data.lrDate)}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>Cases:</Text>
                                        <Text style={styles.value}>{data.noOfCases || "-"}</Text>
                                    </View>
                                    <View style={styles.labelValue}>
                                        <Text style={styles.label}>Total Weight:</Text>
                                        <Text style={styles.value}>{data.weight || "-"}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Table Header */}
                    <View style={styles.tableHeader}>
                        <View style={[styles.cell, styles.colSN]}><Text style={styles.textCenter}>SN</Text></View>
                        <View style={[styles.cell, styles.colHSN]}><Text style={styles.textCenter}>HSN</Text></View>
                        <View style={[styles.cell, styles.colCode]}><Text style={styles.textCenter}>Code</Text></View>
                        <View style={[styles.cell, styles.colDesc]}><Text>Description</Text></View>
                        <View style={[styles.cell, styles.colPack]}><Text style={styles.textCenter}>Pack</Text></View>
                        <View style={[styles.cell, styles.colBatch]}><Text style={styles.textCenter}>Batch</Text></View>
                        <View style={[styles.cell, styles.colMfg]}><Text style={styles.textCenter}>Mfg</Text></View>
                        <View style={[styles.cell, styles.colExp]}><Text style={styles.textCenter}>Exp</Text></View>
                        <View style={[styles.cell, styles.colQty]}><Text style={styles.textCenter}>Qty</Text></View>
                        <View style={[styles.cell, styles.colFree]}><Text style={styles.textCenter}>Free</Text></View>
                        <View style={[styles.cell, styles.colMRP]}><Text style={styles.textRight}>MRP</Text></View>
                        <View style={[styles.cell, styles.colRate]}><Text style={styles.textRight}>Rate</Text></View>
                        <View style={[styles.cell, styles.colDisc]}><Text style={styles.textCenter}>Disc</Text></View>
                        <View style={[styles.cell, styles.colTaxable]}><Text style={styles.textRight}>Taxable</Text></View>
                        <View style={[styles.cell, styles.colCGST]}><Text style={styles.textCenter}>CGST</Text></View>
                        <View style={[styles.cell, styles.colSGST]}><Text style={styles.textCenter}>SGST</Text></View>
                        <View style={[styles.cellLast, styles.colTaxAmt]}><Text style={styles.textRight}>Tax Amt</Text></View>
                    </View>

                    {/* Table Rows & Skeleton */}
                    <View style={styles.flexGrow}>
                        {data.items.map((item, idx) => (
                            <View key={idx} style={styles.tableRow}>
                                <View style={[styles.cell, styles.colSN]}><Text style={styles.textCenter}>{idx + 1}</Text></View>
                                <View style={[styles.cell, styles.colHSN]}><Text style={styles.textCenter}>{item.hsn || "-"}</Text></View>
                                <View style={[styles.cell, styles.colCode]}><Text style={styles.textCenter}>{item.itemCode || "-"}</Text></View>
                                <View style={[styles.cell, styles.colDesc]}><Text>{item.name} {item.category ? `(${item.category})` : ""}</Text></View>
                                <View style={[styles.cell, styles.colPack]}><Text style={styles.textCenter}>{item.packSize}</Text></View>
                                <View style={[styles.cell, styles.colBatch]}><Text style={styles.textCenter}>{item.batchNumber || "-"}</Text></View>
                                <View style={[styles.cell, styles.colMfg]}><Text style={styles.textCenter}>{formatDate(item.manufacturingDate)}</Text></View>
                                <View style={[styles.cell, styles.colExp]}><Text style={styles.textCenter}>{formatDate(item.expiryDate)}</Text></View>
                                <View style={[styles.cell, styles.colQty]}><Text style={styles.textCenter}>{item.quantity}</Text></View>
                                <View style={[styles.cell, styles.colFree]}><Text style={styles.textCenter}>{item.freeQuantity || 0}</Text></View>
                                <View style={[styles.cell, styles.colMRP]}><Text style={styles.textRight}>{Number(item.mrp || 0).toFixed(2)}</Text></View>
                                <View style={[styles.cell, styles.colRate]}><Text style={styles.textRight}>{Number(item.sellPrice || 0).toFixed(2)}</Text></View>
                                <View style={[styles.cell, styles.colDisc]}><Text style={styles.textCenter}>0</Text></View>
                                <View style={[styles.cell, styles.colTaxable]}><Text style={styles.textRight}>{(Number(item.quantity || 0) * Number(item.sellPrice || 0)).toFixed(2)}</Text></View>
                                <View style={[styles.cell, styles.colCGST]}><Text style={styles.textCenter}>{(Number(item.gstRate || 0) / 2).toFixed(1)}%</Text></View>
                                <View style={[styles.cell, styles.colSGST]}><Text style={styles.textCenter}>{(Number(item.gstRate || 0) / 2).toFixed(1)}%</Text></View>
                                <View style={[styles.cellLast, styles.colTaxAmt]}><Text style={styles.textRight}>{Number(item.gstAmount || 0).toFixed(2)}</Text></View>
                            </View>
                        ))}

                        {/* Continuous Vertical Lines Grid for the Blank Space */}
                        <View style={{ flexGrow: 1, flexDirection: 'row' }}>
                            <View style={[styles.cell, styles.colSN, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colHSN, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colCode, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colDesc, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colPack, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colBatch, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colMfg, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colExp, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colQty, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colFree, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colMRP, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colRate, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colDisc, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colTaxable, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colCGST, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cell, styles.colSGST, { borderBottomWidth: 0 }]} />
                            <View style={[styles.cellLast, styles.colTaxAmt, { borderBottomWidth: 0 }]} />
                        </View>
                    </View>

                    {/* Total Summary Row - Aligned with the new column layout */}
                    <View style={[styles.tableRow, { backgroundColor: '#f9f9f9', fontWeight: 'bold', borderTopWidth: 1.2 }]}>
                        <View style={[styles.cell, { width: '76%', borderRightWidth: 1 }]}><Text style={[styles.textRight, styles.bold]}>TOTAL:</Text></View>
                        <View style={[styles.cell, { width: '17%', borderRightWidth: 1 }]}><Text style={[styles.textRight, styles.bold]}>{totalTaxable.toFixed(2)}</Text></View>
                        <View style={[styles.cellLast, { width: '7%' }]}><Text style={[styles.textRight, styles.bold]}>{totalTax.toFixed(2)}</Text></View>
                    </View>

                    <View style={styles.footerRow}>
                        <View style={styles.footerLeft}>
                            <Text style={styles.bold}>HSN/SAC Summary:</Text>
                            <View style={styles.hsnTable}>
                                <View style={styles.hsnHeaderRow}>
                                    <Text style={[styles.hsnCell, styles.bold]}>HSN Code</Text>
                                    <Text style={[styles.hsnCell, styles.bold]}>Taxable Val</Text>
                                    <Text style={[styles.hsnCell, styles.bold]}>CGST</Text>
                                    <Text style={[styles.hsnCell, styles.bold]}>SGST</Text>
                                    <Text style={[styles.hsnCell, { borderRightWidth: 0 }, styles.bold]}>Total Tax</Text>
                                </View>
                                {Object.keys(hsnMap).map(hsn => (
                                    <View key={hsn} style={styles.hsnDataRow}>
                                        <Text style={styles.hsnCell}>{hsn}</Text>
                                        <Text style={styles.hsnCell}>{hsnMap[hsn].taxable.toFixed(2)}</Text>
                                        <Text style={styles.hsnCell}>{(hsnMap[hsn].tax / 2).toFixed(2)}</Text>
                                        <Text style={styles.hsnCell}>{(hsnMap[hsn].tax / 2).toFixed(2)}</Text>
                                        <Text style={[styles.hsnCell, { borderRightWidth: 0 }]}>{hsnMap[hsn].tax.toFixed(2)}</Text>
                                    </View>
                                ))}
                            </View>

                            <View style={{ marginTop: 8 }}>
                                <Text style={styles.bold}>Amount In Words:</Text>
                                <Text>{numberToWords(finalAmtFormatted)}</Text>
                            </View>

                            <View style={{ marginTop: 8, padding: 3, borderTopWidth: 0.5, borderColor: '#ccc' }}>
                                <Text style={{ fontStyle: 'italic' }}><Text style={styles.bold}>Note: </Text>{data.note || "N/A"}</Text>
                            </View>

                            <View style={{ marginTop: 8, padding: 4, backgroundColor: '#fcfcfc', borderWidth: 0.5, borderColor: '#ddd' }}>
                                <Text style={styles.bold}>Bank Details (For NEFT/RTGS):</Text>
                                {data.selectedBanks && data.selectedBanks.length > 0 ? (
                                    data.selectedBanks.map((b: any, i: number) => (
                                        <View key={i} style={{ marginBottom: 2 }}>
                                            <Text><Text style={styles.bold}>Beneficiary:</Text> {b.beneficiary || company.bankDetails.beneficiary}</Text>
                                            <Text>{b.bankName} | A/c: {b.accountNo} | IFSC: {b.ifsc}</Text>
                                            <Text><Text style={styles.bold}>Branch:</Text> {b.branch || company.bankDetails.branch}</Text>
                                        </View>
                                    ))
                                ) : (
                                    <View>
                                        <Text><Text style={styles.bold}>Beneficiary:</Text> {company.bankDetails.beneficiary}</Text>
                                        <Text>{company.bankDetails.bankName} | A/c: {company.bankDetails.accountNo} | IFSC: {company.bankDetails.ifsc}</Text>
                                        <Text><Text style={styles.bold}>Branch:</Text> {company.bankDetails.branch}</Text>
                                    </View>
                                )}
                            </View>
                        </View>

                        {/* Summary Block */}
                        <View style={styles.footerRight}>
                            <View style={styles.totalRow}>
                                <Text>Total Gross Value:</Text>
                                <Text>{totalGross.toFixed(2)}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text>Disc Amt.:</Text>
                                <Text>{discAmt.toFixed(2)}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text>CGST:</Text>
                                <Text>{cgst.toFixed(2)}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text>SGST:</Text>
                                <Text>{sgst.toFixed(2)}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text>Round Off:</Text>
                                <Text>{roundOff.toFixed(2)}</Text>
                            </View>
                            <View style={[styles.totalRow, { marginTop: 10, paddingTop: 5, borderTopWidth: 1, borderColor: '#000' }]}>
                                <Text style={[styles.bold, { fontSize: 9.5 }]}>Invoice Total:</Text>
                                <Text style={[styles.bold, { fontSize: 9.5 }]}>Rs. {finalAmtFormatted}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Terms & Conditions */}
                    <View style={{ flexDirection: 'row', minHeight: 40 }}>
                        <View style={{ width: '60%', padding: 5, borderRightWidth: 1, borderColor: '#000' }}>
                            <Text style={styles.bold}>Terms & Conditions:</Text>
                            <Text>1. Goods once sold will not be taken back or exchanged.</Text>
                            <Text>2. Interest @24% p.a. will be charged if payment is not made within due date.</Text>
                            <Text>3. All disputes subject to Jurisdication only.</Text>
                        </View>
                        <View style={{ width: '40%', padding: 5, justifyContent: 'flex-end', alignItems: 'center' }}>
                            <Text style={{ marginBottom: 20 }}>For {company.name}</Text>
                            <Text style={styles.bold}>Authorised Signatory</Text>
                        </View>
                    </View>
                </View>
            </Page>
        </Document>
    );
};

export default SellInvoicePDF;
