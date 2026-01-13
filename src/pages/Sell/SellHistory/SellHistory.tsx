import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import Swal from "sweetalert2";

/* ---------- Components ---------- */
import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
} from "../../../components/ui/table";
import Pagination from "../../../components/common/Pagination";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";

/* ---------- Icons ---------- */
import { FiEdit, FiEye, FiDownload } from "react-icons/fi";
import { MdCancel, MdRestore } from "react-icons/md";
import { pdf } from "@react-pdf/renderer";
import SellInvoiceCreditPDF from "../SellInvoice/SellInvoiceCreditPDF";
import SearchableSelect, { SearchableSelectOption } from "../../../components/common/SearchableSelect";

/* ---------- Reusable Components ---------- */
import SellModal from "../../../components/SellInvoiceComp/SellModal";
import SellPDFModal, { PDFExtraData } from "../../../components/SellInvoiceComp/SellPDFModal";

/* ---------- Interfaces ---------- */
interface SellItem {
    medicineId: string;
    name: string;
    category: string;
    specification: string;
    packSize: string;
    quantity: number;
    mrp: number;
    sellPrice: number;
    gstRate: number;
    gstAmount: number;
    totalPrice: number;
    _id: string;
}

interface CustomerInfo {
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    gstin: string;
    drugLicenseNo?: string;
    panNo?: string;
}

interface DeliveryInfo {
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
}

interface BankDetails {
    beneficiary: string;
    bankName: string;
    accountNo: string;
    ifsc: string;
    branch: string;
    isDefault?: boolean;
}

interface WarehouseInfo {
    _id: string;
    name: string;
    gstin: string;
    cin: string;
    dlNo1: string;
    dlNo2: string;
    address: string;
    bankDetails?: BankDetails[];
}

interface Sell {
    _id: string;
    invoiceNo: string;
    invoiceDate: string;
    customerInfo: CustomerInfo;
    deliveryInfo?: DeliveryInfo;
    warehouseId: WarehouseInfo;
    items: SellItem[];
    netAmount: number;
    paymentMode?: string;
    paymentTerms?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    // Legacy support
    billNumber?: string;
    sellOrderNumber?: string;
    billDate?: string;
    sellDate?: string;
    finalAmount?: number;
    grossAmount?: number;
    totalGST?: number;
    eWayBillNo?: string;
    eWayBillDate?: string;
    note?: string;
    noOfCases?: string;
    weight?: string;
    lrNo?: string;
    lrDate?: string;
    transportation?: string;
    selectedBanks?: BankDetails[];
}

interface SellHistoryResponse {
    success: boolean;
    data: Sell[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

const SellHistory = () => {
    const navigate = useNavigate();

    /* ---------- States ---------- */
    const [sells, setSells] = useState<Sell[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [selectedSell, setSelectedSell] = useState<Sell | null>(
        null
    );
    const [showViewModal, setShowViewModal] = useState(false);
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [sellForPDF, setSellForPDF] = useState<Sell | null>(null);

    // Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchOptions, setSearchOptions] = useState<SearchableSelectOption[]>([]);

    /* ---------- Fetch Sell History ---------- */
    const fetchSellHistory = async (page: number = 1, searchStr: string = "") => {
        setLoading(true);
        try {
            const response = await axios.get<SellHistoryResponse>(
                `${BACKEND_URL}/sells?page=${page}&limit=10${searchStr ? `&search=${searchStr}` : ""}`,
                {
                    headers: {
                        Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                    },
                }
            );

            // Handle different response structures
            const responseData = response.data;
            const sellsData = responseData.data || [];
            const pagination = responseData.pagination || { page: 1, pages: 1, total: 0 };

            setSells(sellsData);
            setCurrentPage(pagination.page);
            setTotalPages(pagination.pages);
            setTotalItems(pagination.total);
        } catch (error: any) {
            // Set empty array on error to prevent undefined issues
            setSells([]);
            setCurrentPage(1);
            setTotalPages(0);
            setTotalItems(0);

            Swal.fire({
                text:
                    error?.response?.data?.message ||
                    "Error while fetching sell history",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Cancel Sell ---------- */
    const handleCancel = async (sellId: string) => {
        Swal.fire({
            title: "Cancel Sale?",
            text: "This will reverse the stock. You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, cancel it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.put(
                        `${BACKEND_URL}/sells/${sellId}/cancel`,
                        {},
                        {
                            headers: {
                                Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                            },
                        }
                    );

                    Swal.fire({
                        text: "Sale cancelled successfully!",
                        icon: "success",
                    });

                    // Refresh the list
                    fetchSellHistory(currentPage, searchQuery);
                } catch (error: any) {
                    Swal.fire({
                        text:
                            error?.response?.data?.message || "Error while cancelling sale",
                        icon: "error",
                    });
                }
            }
        });
    };

    /* ---------- Uncancel Sell ---------- */
    const handleUncancel = async (sellId: string) => {
        Swal.fire({
            title: "Uncancel Sale?",
            text: "This will restore the stock deduction. Make sure you have enough stock!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, uncancel it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.put(
                        `${BACKEND_URL}/sells/${sellId}/uncancel`,
                        {},
                        {
                            headers: {
                                Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                            },
                        }
                    );

                    Swal.fire({
                        text: "Sale uncancelled successfully!",
                        icon: "success",
                    });

                    // Refresh the list
                    fetchSellHistory(currentPage, searchQuery);
                } catch (error: any) {
                    Swal.fire({
                        text:
                            error?.response?.data?.message || "Error while uncancelling sale",
                        icon: "error",
                    });
                }
            }
        });
    };

    /* ---------- Handle Edit ---------- */
    const handleEdit = (sell: Sell) => {
        // Navigate to sell invoice with edit mode and ID in URL
        navigate(`/sell-invoice?edit=true&id=${sell._id}`);
    };

    /* ---------- Handle Download ---------- */
    const handleDownload = (sell: Sell) => {
        setSellForPDF(sell);
        setShowPDFModal(true);
    };

    const confirmDownload = async (extraData: PDFExtraData) => {
        if (!sellForPDF) return;

        try {
            // Update the sale record with these new details so they persist
            // SKIP update if cancelled, as backend forbids it
            if (sellForPDF.status !== "CANCELLED") {
                await axios.put(`${BACKEND_URL}/sells/${sellForPDF._id}`, {
                    deliveryInfo: extraData.deliveryInfo,
                    eWayBillNo: extraData.eWayBillNo,
                    eWayBillDate: extraData.eWayBillDate,
                    noOfCases: extraData.noOfCases,
                    weight: extraData.weight,
                    lrNo: extraData.lrNo,
                    lrDate: extraData.lrDate,
                    transportation: extraData.transportation,
                    note: extraData.note,
                    selectedBanks: extraData.selectedBanks
                }, {
                    headers: {
                        Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                    }
                });
            }

            // Refresh local data so if they open it again immediately it's there
            fetchSellHistory(currentPage, searchQuery);

            const pdfData = {
                sellOrderNumber: sellForPDF.invoiceNo || sellForPDF.sellOrderNumber,
                sellDate: sellForPDF.invoiceDate || sellForPDF.sellDate || new Date().toISOString(),
                warehouseId: sellForPDF.warehouseId?._id || "unknown",
                companyInfo: sellForPDF.warehouseId,
                customerInfo: sellForPDF.customerInfo,
                deliveryInfo: extraData.deliveryInfo,
                eWayBillNo: extraData.eWayBillNo,
                eWayBillDate: extraData.eWayBillDate,
                noOfCases: extraData.noOfCases,
                weight: extraData.weight,
                lrNo: extraData.lrNo,
                lrDate: extraData.lrDate,
                transportation: extraData.transportation,
                note: extraData.note,
                selectedBanks: extraData.selectedBanks,
                items: sellForPDF.items.map((item: any) => ({
                    name: item.productId?.brandName || item.name || "Item",
                    category: item.productId?.category || item.category || "",
                    packSize: item.productId?.packSize || item.packSize || "",
                    quantity: item.quantity,
                    mrp: item.mrp || 0,
                    sellPrice: item.salePrice || item.sellPrice || 0,
                    gstRate: item.gstPercent || item.gstRate || 0,
                    gstAmount: item.gstAmount || 0,
                    totalPrice: item.totalAmount || item.totalPrice || 0,
                    batchNumber: item.batchId?.batchNo || item.batchNumber || "",
                    manufacturingDate: item.batchId?.manufacturingDate || item.manufacturingDate || "",
                    expiryDate: item.batchId?.expiryDate || item.expiryDate || "",
                    hsn: item.batchId?.hsnCode || item.hsn || "",
                    itemCode: item.batchId?.itemCode || item.itemCode || ""
                })),
                subtotal: sellForPDF.grossAmount || 0,
                taxAmount: sellForPDF.totalGST || 0,
                discountRate: 0,
                discountAmount: 0,
                finalAmount: sellForPDF.netAmount || sellForPDF.finalAmount || 0,
                paymentTerms: sellForPDF.paymentTerms || "",
                status: sellForPDF.status, // Pass status for watermark
            };

            // Use the new pixel-optmized GST Invoice Credit format
            const PDFComponent = SellInvoiceCreditPDF;
            const blob = await pdf(<PDFComponent data={pdfData as any} />).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `Invoice_${sellForPDF.invoiceNo || sellForPDF.sellOrderNumber || "Sale"}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setShowPDFModal(false);
            setSellForPDF(null);
        } catch (error) {
            console.error("PDF generation failed", error);
            Swal.fire("Error", "Failed to generate PDF", "error");
        }
    };

    /* ---------- Handle View ---------- */
    const handleView = (sell: Sell) => {
        setSelectedSell(sell);
        setShowViewModal(true);
    };

    /* ---------- Format Date ---------- */
    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "-";
        return new Date(dateString)
            .toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            })
            .replace(/\//g, "-");
    };

    /* ---------- Format Currency ---------- */
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    };

    /* ---------- Initial Load ---------- */
    useEffect(() => {
        // Initial load without search
        fetchSellHistory(1, "");
    }, []);

    /* ---------- Handle Page Change ---------- */
    const handlePageChange = (page: number) => {
        fetchSellHistory(page, searchQuery);
    };

    /* ---------- Handle Search ---------- */
    // Debounce search
    const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        debounceTimeout.current = setTimeout(() => {
            fetchSellHistory(1, query);
        }, 500);
    };

    const handleSelectInvoice = (val: string) => {
        // Clear timeout if user selects an option immediately
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }
        
        setSearchQuery(val);
        fetchSellHistory(1, val);
    };

    // Update options when sells change, so the dropdown reflects current table results
    useEffect(() => {
        if (sells) {
            const opts = sells.map(s => ({
                label: s.invoiceNo || s.sellOrderNumber || "Unknown",
                value: s.invoiceNo || s.sellOrderNumber || ""
            })).filter(o => o.value);
            setSearchOptions(opts);
        }
    }, [sells]);

    return (
        <>
            <PageMeta title="Sell History | CBO - MANMED" description="" />
            <PageBreadcrumb pageTitle="Sell History" />

            <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                {/* Heading */}
                <div className="w-full bg-green-600 dark:bg-green-800 px-4 py-1.5 rounded-tl-lg rounded-tr-lg text-white flex justify-between items-center">
                    <span className="text-lg font-semibold dark:text-gray-100">
                        Sell History
                    </span>
                    <div className="flex items-center gap-3">
                         <div className="w-64">
                            <SearchableSelect
                                placeholder="Search Invoice No..."
                                value={searchQuery}
                                onChange={handleSelectInvoice}
                                onSearch={handleSearch}
                                options={searchOptions}
                                className="text-gray-900" 
                            />
                        </div>
                        <button
                            onClick={() => navigate("/sell-invoice")}
                            className="bg-white text-green-600 px-4 py-1.5 text-sm rounded-md hover:bg-gray-100 transition font-medium"
                        >
                            + New Sale
                        </button>
                    </div>
                </div>

                {/* Table Content */}
                <div className="p-4">
                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                        </div>
                    ) : !sells || sells.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 px-4">
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-full p-6 mb-6">
                                <svg
                                    className="w-20 h-20 text-green-600 dark:text-green-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={1.5}
                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                                No Sell Records Found
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 text-center mb-6 max-w-md">
                                You haven't created any sell invoices yet. Start by creating your first sale to see it listed here.
                            </p>
                            <button
                                onClick={() => navigate("/sell-invoice")}
                                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                                Create Your First Sale
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table className="border-collapse min-w-full">
                                    <TableHeader className="bg-gray-50 dark:bg-gray-800/50">
                                        <TableRow>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                S.No
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                SO Number
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Sell Date
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Customer
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Items
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Amount
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Actions
                                            </TableCell>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sells.map((sell, index) => (
                                            <TableRow
                                                key={sell._id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition"
                                            >
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {(currentPage - 1) * 10 + index + 1}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 font-medium whitespace-nowrap">
                                                    {sell.invoiceNo || sell.billNumber || sell.sellOrderNumber}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {formatDate(sell.invoiceDate || sell.billDate || sell.sellDate)}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    <div>
                                                        <div className="font-medium whitespace-nowrap">
                                                            {sell.customerInfo?.name || "-"}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                            {sell.customerInfo?.contactPerson || "-"}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full text-xs font-medium">
                                                        {sell.items?.length || 0} item
                                                        {(sell.items?.length || 0) > 1 ? "s" : ""}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {formatCurrency(sell.netAmount || sell.finalAmount || 0)}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs border-b dark:border-gray-700">
                                                    <div className="flex justify-center gap-2">
                                                        <button
                                                            onClick={() => handleView(sell)}
                                                            className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition"
                                                            title="View Details"
                                                        >
                                                            <FiEye size={16} />
                                                        </button>
                                                        {sell.status !== "CANCELLED" && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleEdit(sell)}
                                                                    className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-md transition"
                                                                    title="Edit Sale"
                                                                >
                                                                    <FiEdit size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleCancel(sell._id)}
                                                                    className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition"
                                                                    title="Cancel Sale"
                                                                >
                                                                    <MdCancel size={16} />
                                                                </button>
                                                            </>
                                                        )}
                                                        {sell.status === "CANCELLED" && (
                                                            <button
                                                                onClick={() => handleUncancel(sell._id)}
                                                                className="p-1 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-md transition"
                                                                title="Uncancel Sale"
                                                            >
                                                                <MdRestore size={16} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDownload(sell)}
                                                            className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-md transition"
                                                            title="Download Invoice"
                                                        >
                                                            <FiDownload size={16} />
                                                        </button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="mt-4 flex justify-between items-center">
                                    <div className="text-sm text-gray-600 dark:text-gray-400">
                                        Showing {(currentPage - 1) * 10 + 1} to{" "}
                                        {Math.min(currentPage * 10, totalItems)} of {totalItems}{" "}
                                        entries
                                    </div>
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* View Modal */}
            {showViewModal && selectedSell && (
                <SellModal
                    sell={selectedSell as any}
                    onClose={() => setShowViewModal(false)}
                    onEdit={handleEdit as any}
                />
            )}
            {/* PDF Extra Info Modal */}
            {showPDFModal && sellForPDF && (
                <SellPDFModal
                    isOpen={showPDFModal}
                    onClose={() => {
                        setShowPDFModal(false);
                        setSellForPDF(null);
                    }}
                    onGenerate={confirmDownload}
                    initialDeliveryInfo={{
                        contactPerson: sellForPDF.deliveryInfo?.contactPerson || sellForPDF.customerInfo.contactPerson || "",
                        email: sellForPDF.deliveryInfo?.email || sellForPDF.customerInfo.email || "",
                        phone: sellForPDF.deliveryInfo?.phone || sellForPDF.customerInfo.phone || "",
                        address: sellForPDF.deliveryInfo?.address || sellForPDF.customerInfo.address || ""
                    }}
                    initialExtraData={{
                        eWayBillNo: sellForPDF.eWayBillNo,
                        eWayBillDate: sellForPDF.eWayBillDate,
                        note: sellForPDF.note,
                        noOfCases: sellForPDF.noOfCases,
                        weight: sellForPDF.weight,
                        lrNo: sellForPDF.lrNo,
                        lrDate: sellForPDF.lrDate,
                        transportation: sellForPDF.transportation,
                        selectedBanks: sellForPDF.selectedBanks
                    }}
                    availableBanks={sellForPDF.warehouseId?.bankDetails || []}
                    customerName={sellForPDF.customerInfo.name}
                    readOnly={sellForPDF.status === "CANCELLED"}
                />
            )}
        </>
    );
};

export default SellHistory;
