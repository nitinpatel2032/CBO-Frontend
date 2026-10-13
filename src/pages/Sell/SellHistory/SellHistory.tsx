import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from '../../../helper/axiosInstance';
import Swal from "sweetalert2";

/* ---------- Components ---------- */
import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import Pagination from "../../../components/common/Pagination";
import DataTable from "../../../components/common/DataTable";
import Badge from "../../../components/common/Badge";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";
import { getCachedList, setCachedList } from "../../../helper/sessionCache";

/* ---------- Icons ---------- */
import { FiEdit, FiEye, FiDownload, FiPlus, FiTrash2 } from "react-icons/fi";
import { pdf } from "@react-pdf/renderer";
import SellInvoiceCreditPDF from "../SellInvoice/SellInvoiceCreditPDF";
import SearchableSelect, {
    SearchableSelectOption,
} from "../../../components/common/SearchableSelect";

/* ---------- Reusable Components ---------- */
import SellModal from "../../../components/SellInvoiceComp/SellModal";
import SellPDFModal, {
    PDFExtraData,
} from "../../../components/SellInvoiceComp/SellPDFModal";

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
    items?: SellItem[];
    itemCount?: number;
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
    const [selectedSell, setSelectedSell] = useState<Sell | null>(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showPDFModal, setShowPDFModal] = useState(false);
    const [sellForPDF, setSellForPDF] = useState<Sell | null>(null);

    // Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchOptions, setSearchOptions] = useState<SearchableSelectOption[]>(
        [],
    );

    /* ---------- Fetch Sell History ---------- */
    const fetchSellHistory = async (page: number = 1, searchStr: string = "") => {
        setLoading(true);
        try {
            const response = await axiosInstance.get<SellHistoryResponse>(
                `${BACKEND_URL}/sells?page=${page}&limit=10${searchStr ? `&search=${searchStr}` : ""}`);

            // Handle different response structures
            const responseData = response.data;
            const sellsData = responseData.data || [];
            const pagination = responseData.pagination || {
                page: 1,
                pages: 1,
                total: 0,
            };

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
                    error?.response?.data?.message || "Error while fetching sell history",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Delete Sell ---------- */
    const handleDelete = async (sellId: string) => {
        Swal.fire({
            title: "Delete Sale?",
            text: "This will reverse the stock and permanently delete this sale record. You cannot undo this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axiosInstance.delete(`${BACKEND_URL}/sells/${sellId}`);

                    Swal.fire({
                        text: "Sale deleted successfully!",
                        icon: "success",
                    });

                    // Refresh the list
                    fetchSellHistory(currentPage, searchQuery);
                } catch (error: any) {
                    Swal.fire({
                        text: error?.response?.data?.message || "Error while deleting sale",
                        icon: "error",
                    });
                }
            }
        });
    };

    /* ---------- Handle Edit ---------- */
    const handleEdit = (sell: Sell) => {
        // Navigate to sales invoice with edit mode and ID in URL
        navigate(`/sales-invoice?edit=true&id=${sell._id}`);
    };

    /* ---------- Handle Download ---------- */
    const handleDownload = async (sell: Sell) => {
        try {
            setLoading(true);
            const res = await axiosInstance.get(`${BACKEND_URL}/sells/${sell._id}`);
            if (res.data.success) {
                const fullSell = res.data.data;

                // Ensure warehouse with bankDetails is available
                const whObj = fullSell.warehouseId;
                const whId = typeof whObj === "object" ? whObj?._id : whObj;

                if (whId && (!whObj?.bankDetails || whObj.bankDetails.length === 0)) {
                    try {
                        const whRes = await axiosInstance.get(`${BACKEND_URL}/warehouses/${whId}`);
                        if (whRes.data.success && whRes.data.data) {
                            fullSell.warehouseId = whRes.data.data;
                        }
                    } catch (whErr) {
                        console.error("Error fetching warehouse bank details for PDF", whErr);
                    }
                }

                setSellForPDF(fullSell);
                setShowPDFModal(true);
            }
        } catch (err) {
            Swal.fire("Error", "Failed to fetch sale details", "error");
            return;
        } finally {
            setLoading(false);
        }
    };

    const confirmDownload = async (extraData: PDFExtraData) => {
        if (!sellForPDF) return;

        try {
            // Update the sale record with these new details so they persist
            // SKIP update if cancelled, as backend forbids it
            if (sellForPDF.status !== "CANCELLED") {
                await axiosInstance.put(
                    `${BACKEND_URL}/sells/${sellForPDF._id}`,
                    {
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
                    });
            }

            // Refresh local data so if they open it again immediately it's there
            fetchSellHistory(currentPage, searchQuery);

            const pdfData = {
                sellOrderNumber: sellForPDF.invoiceNo || sellForPDF.sellOrderNumber,
                sellDate:
                    sellForPDF.invoiceDate ||
                    sellForPDF.sellDate ||
                    new Date().toISOString(),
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
                items: (sellForPDF.items || []).map((item: any) => ({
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
                    manufacturingDate:
                        item.batchId?.manufacturingDate || item.manufacturingDate || "",
                    expiryDate: item.batchId?.expiryDate || item.expiryDate || "",
                    hsn: item.batchId?.hsnCode || item.hsn || "",
                    itemCode: item.batchId?.itemCode || item.itemCode || "",
                    freeQuantity: item.freeQuantity || 0,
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
    const handleView = async (sell: Sell) => {
        const cacheKey = `sell_detail_${sell._id}`;
        const cachedData = getCachedList(cacheKey);
        if (cachedData) {
            setSelectedSell(cachedData);
            setShowViewModal(true);
            return;
        }

        try {
            setLoading(true);
            const res = await axiosInstance.get(`${BACKEND_URL}/sells/${sell._id}`, {

            });
            if (res.data.success) {
                setCachedList(cacheKey, res.data.data);
                setSelectedSell(res.data.data);
                setShowViewModal(true);
            }
        } catch (err) {
            Swal.fire("Error", "Failed to fetch sale details", "error");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Format Date ---------- */
    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "-";
        // If plain date string like "2026-03-26", extract parts directly (no timezone shift)
        if (typeof dateString === "string" && dateString.length >= 10 && !dateString.includes("T")) {
            const [y, m, d] = dateString.substring(0, 10).split("-");
            return `${d}-${m}-${y}`;
        }
        // ISO string — use local date parts to avoid UTC-to-IST shift
        const dt = new Date(dateString);
        if (isNaN(dt.getTime())) return "-";
        const day = String(dt.getDate()).padStart(2, "0");
        const month = String(dt.getMonth() + 1).padStart(2, "0");
        const year = dt.getFullYear();
        return `${day}-${month}-${year}`;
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
            const opts = sells
                .map((s) => ({
                    label: s.invoiceNo || s.sellOrderNumber || "Unknown",
                    value: s.invoiceNo || s.sellOrderNumber || "",
                }))
                .filter((o) => o.value);
            setSearchOptions(opts);
        }
    }, [sells]);

    const columns = [
        {
            key: "sno",
            header: "S.No",
            className: "w-[5%] text-center",
            render: (item: any, index?: number) => ((currentPage - 1) * 10 + (typeof index === "number" ? index : sells.indexOf(item)) + 1)
        },
        {
            key: "soNumber",
            header: "SO Number",
            className: "w-[16%]",
            render: (sell: any) => (
                <span className="font-bold text-blue-600 dark:text-blue-400 block truncate">
                    {sell.invoiceNo || sell.billNumber || sell.sellOrderNumber}
                </span>
            )
        },
        {
            key: "sellDate",
            header: "Sell Date",
            className: "w-[12%]",
            render: (sell: any) => formatDate(sell.invoiceDate || sell.billDate || sell.sellDate)
        },
        {
            key: "customer",
            header: "Customer",
            className: "w-[30%]",
            render: (sell: any) => (
                <div className="truncate">
                    <div className="font-medium text-slate-900 dark:text-white truncate block" title={sell.customerInfo?.name || "-"}>
                        {sell.customerInfo?.name || "-"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                        {sell.customerInfo?.contactPerson || "-"}
                    </div>
                </div>
            )
        },
        {
            key: "items",
            header: "Items",
            className: "w-[10%]",
            render: (sell: any) => (
                <Badge variant="green">
                    {sell.itemCount ?? sell.items?.length ?? 0} item{(sell.itemCount ?? sell.items?.length ?? 0) === 1 ? "" : "s"}
                </Badge>
            )
        },
        {
            key: "amount",
            header: "Amount",
            className: "w-[13%] font-semibold text-slate-900 dark:text-white",
            render: (sell: any) => formatCurrency(sell.netAmount || sell.finalAmount || 0)
        },
        {
            key: "actions",
            header: "Actions",
            className: "w-[14%] text-center",
            render: (sell: any) => (
                <div className="flex items-center justify-center gap-1.5">
                    <button
                        onClick={() => handleView(sell)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer"
                        title="View Details"
                    >
                        <FiEye size={16} />
                    </button>
                    {sell.status !== "CANCELLED" && (
                        <button
                            onClick={() => handleEdit(sell)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-lg transition-colors cursor-pointer"
                            title="Edit Sale"
                        >
                            <FiEdit size={16} />
                        </button>
                    )}
                    {sell.status !== "CANCELLED" && (
                        <button
                            onClick={() => handleDelete(sell._id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
                            title="Delete Sale"
                        >
                            <FiTrash2 size={16} />
                        </button>
                    )}
                    <button
                        onClick={() => handleDownload(sell)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-colors cursor-pointer"
                        title="Download Invoice"
                    >
                        <FiDownload size={16} />
                    </button>
                </div>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Sales History | CBO - MANMED" description="View and manage sales orders and invoices" />
            <PageBreadcrumb pageTitle="Sales History" />

            <div className="space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-700 dark:bg-slate-800 p-3 sm:px-4 sm:py-2.5 rounded-t-xl text-white border-b border-slate-600/50 dark:border-slate-700/80 shadow-2xs min-h-[52px]">
                    <span className="text-base font-bold tracking-tight text-white dark:text-slate-100">Sales History</span>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center w-full sm:w-auto">
                        <div className="w-full sm:w-60">
                            <SearchableSelect
                                placeholder="Search Invoice No..."
                                value={searchQuery}
                                onChange={handleSelectInvoice}
                                onSearch={handleSearch}
                                options={searchOptions}
                                className="w-full text-slate-900"
                            />
                        </div>
                        <button
                            onClick={() => navigate("/sales-invoice")}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 bg-white text-slate-800 font-semibold text-xs rounded-lg shadow-sm hover:bg-slate-100 transition cursor-pointer shrink-0"
                        >
                            <FiPlus size={14} /> New Sale
                        </button>
                    </div>
                </div>

                {/* Shared DataTable Primitive */}
                <DataTable data={sells} columns={columns} loading={loading} actions={false} />

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 rounded-b-lg">
                        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing <span className="font-medium">{(currentPage - 1) * 10 + 1}</span> to{" "}
                                    <span className="font-medium">
                                        {Math.min(currentPage * 10, totalItems)}
                                    </span>{" "}
                                    of <span className="font-medium">{totalItems}</span> results
                                </p>
                            </div>
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </div>
                )}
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
                        contactPerson:
                            sellForPDF.deliveryInfo?.contactPerson ||
                            sellForPDF.customerInfo.contactPerson ||
                            "",
                        email:
                            sellForPDF.deliveryInfo?.email ||
                            sellForPDF.customerInfo.email ||
                            "",
                        phone:
                            sellForPDF.deliveryInfo?.phone ||
                            sellForPDF.customerInfo.phone ||
                            "",
                        address:
                            sellForPDF.deliveryInfo?.address ||
                            sellForPDF.customerInfo.address ||
                            "",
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
                        selectedBanks: sellForPDF.selectedBanks,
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
