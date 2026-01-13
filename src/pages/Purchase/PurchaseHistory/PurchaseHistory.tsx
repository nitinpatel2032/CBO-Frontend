import { useEffect, useState } from "react";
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

/* ---------- Reusable Components ---------- */
import PurchaseModal from "../../../components/PurchaseInvoiceComp/PurchaseModal";

/* ---------- Icons ---------- */
import { FiEdit, FiEye, FiDownload } from "react-icons/fi";
import { MdCancel, MdRestore } from "react-icons/md";
import { pdf } from "@react-pdf/renderer";
import InvoicePDF from "../PurchaseInvoice/InvoicePDF";

// import { BsCalendarDateFill } from "react-icons/bs";

/* ---------- Interfaces ---------- */
interface PurchaseItem {
    productId: {
        _id: string;
        brandName: string;
        category?: string;
    };
    packSize: string;
    quantity: number;
    mrp: number;
    purchasePrice: number;
    gstPercent: number;
    gstAmount: number;
    totalAmount: number;
    deliveryDate: string;
    batchNo: string;
    expiryDate: string;
    _id: string;
}


interface Purchase {
    _id: string;
    invoiceNo: string;
    invoiceDate: string;
    deliveryInfo?: {
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
        gstin: string;
        dlNo1: string;
        dlNo2: string;
        cin: string;
    };
    paymentTerms?: string;
    supplierId: {
        _id: string;
        name: string;
        gstin?: string;
        address?: string;
        drugLicenseNo?: string;
        contactPersons: { name: string; phone?: string; email?: string }[];
    };
    warehouseId: {
        _id: string;
        name: string;
        code?: string;
    };
    items: PurchaseItem[];
    grossAmount: number;
    totalGST: number;
    netAmount: number;
    status: string;
    hasSales?: boolean;
    createdAt: string;
    updatedAt: string;
}

// Response Interface
interface PurchaseHistoryResponse {
    success: boolean;
    data: Purchase[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

const PurchaseHistory = () => {
    const navigate = useNavigate();

    /* ---------- States ---------- */
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(
        null
    );
    const [showViewModal, setShowViewModal] = useState(false);
    const [isDownloading, setIsDownloading] = useState<string | null>(null); // Store ID of downloading item

    /* ---------- Fetch Purchase History ---------- */
    const fetchPurchaseHistory = async (page: number = 1) => {
        setLoading(true);
        try {
            const response = await axios.get<PurchaseHistoryResponse>(
                `${BACKEND_URL}/purchases?page=${page}&limit=10`,
                {
                    headers: {
                        Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                    },
                }
            );

            setPurchases(response.data.data);
            setCurrentPage(response.data.pagination.page);
            setTotalPages(response.data.pagination.pages);
            setTotalItems(response.data.pagination.total);
        } catch (error: any) {
            Swal.fire({
                text:
                    error?.response?.data?.message ||
                    "Error while fetching purchase history",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Cancel Purchase ---------- */
    const handleDelete = async (purchaseId: string) => {
        Swal.fire({
            title: "Cancel Purchase?",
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
                        `${BACKEND_URL}/purchases/${purchaseId}/cancel`,
                        {},
                        {
                            headers: {
                                Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                            },
                        }
                    );

                    Swal.fire({
                        text: "Purchase cancelled successfully!",
                        icon: "success",
                    });

                    // Refresh the list
                    fetchPurchaseHistory(currentPage);
                } catch (error: any) {
                    Swal.fire({
                        text:
                            error?.response?.data?.message || "Error while cancelling purchase",
                        icon: "error",
                    });
                }
            }
        });
    };

    /* ---------- Uncancel Purchase ---------- */
    const handleUncancel = async (purchaseId: string) => {
        Swal.fire({
            title: "Uncancel Purchase?",
            text: "This will revert the status to Pending. You can then edit or process it.",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, uncancel it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axios.put(
                        `${BACKEND_URL}/purchases/${purchaseId}/uncancel`,
                        {},
                        {
                            headers: {
                                Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                            },
                        }
                    );

                    Swal.fire({
                        text: "Purchase uncanceled successfully!",
                        icon: "success",
                    });

                    // Refresh the list
                    fetchPurchaseHistory(currentPage);
                } catch (error: any) {
                    Swal.fire({
                        text:
                            error?.response?.data?.message || "Error while uncanceling purchase",
                        icon: "error",
                    });
                }
            }
        });
    };

    /* ---------- Handle Edit ---------- */
    const handleEdit = (purchase: Purchase) => {
        // If entry is already done, go to Entry Edit mode
        if (purchase.status === "COMPLETED") {
            navigate(`/purchase-invoice?entry=true&id=${purchase._id}&editEntry=true`);
        } else {
            // Otherwise go to PO Edit mode
            navigate(`/purchase-invoice?edit=true&id=${purchase._id}`);
        }
    };



    /* ---------- Handle View ---------- */

    const handleView = async (purchase: Purchase) => {
        try {
            setLoading(true);
            const res = await axios.get(`${BACKEND_URL}/purchases/${purchase._id}`, {
                headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` },
            });
            if (res.data.success) {
                setSelectedPurchase(res.data.data);
                setShowViewModal(true);
            }
        } catch (err) {
            Swal.fire("Error", "Failed to fetch purchase details", "error");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Handle Download PDF ---------- */
    const handleDownload = async (purchase: Purchase) => {
        try {
            setIsDownloading(purchase._id);
            // 1. Fetch Full Data
            const res = await axios.get(`${BACKEND_URL}/purchases/${purchase._id}`, {
                headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` },
            });

            if (res.data.success) {
                const fullData = res.data.data;
                // 2. Generate PDF Blob
                const blob = await pdf(<InvoicePDF data={mapToPDFData(fullData)} />).toBlob();

                // 3. Trigger Download
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `Invoice_${fullData.invoiceNo}.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        } catch (err) {
            console.error(err);
            Swal.fire("Error", "Failed to download PDF", "error");
        } finally {
            setIsDownloading(null);
        }
    };

    /* ---------- Format Date ---------- */
    const formatDate = (dateString: string) => {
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

    const mapToPDFData = (purchase: Purchase): any => {
        const warehouse = purchase.warehouseId as any;
        const whContact = warehouse?.contacts?.find((c: any) => c.isDefault) || warehouse?.contacts?.[0] || {};

        return {
            supplierInfo: {
                name: purchase.supplierId?.name || "",
                address: purchase.supplierId?.address || "",
                gstin: purchase.supplierId?.gstin || "",
                cin: (purchase.supplierId as any)?.cin || "",
                dlNo: purchase.supplierId?.drugLicenseNo || "",
                phone: purchase.supplierId?.contactPersons?.[0]?.phone || "",
                email: purchase.supplierId?.contactPersons?.[0]?.email || "",
                contactPerson: purchase.supplierId?.contactPersons?.[0]?.name || "",
            },
            deliveryInfo: {
                name: purchase.deliveryInfo?.name || warehouse?.name || "",
                address: purchase.deliveryInfo?.address || warehouse?.address || "",
                gstin: purchase.deliveryInfo?.gstin || warehouse?.gstin || "",
                dlNo1: purchase.deliveryInfo?.dlNo1 || warehouse?.dlNo1 || "",
                dlNo2: purchase.deliveryInfo?.dlNo2 || warehouse?.dlNo2 || "",
                cin: purchase.deliveryInfo?.cin || warehouse?.cin || "",
                phone: purchase.deliveryInfo?.phone || whContact?.phone || "",
                email: purchase.deliveryInfo?.email || whContact?.email || "",
                contactPerson: purchase.deliveryInfo?.contactPerson || whContact?.name || "",
            },
            purchaseOrderNumber: purchase.invoiceNo,
            purchaseDate: purchase.invoiceDate,
            paymentTerms: purchase.paymentTerms || "",
            items: purchase.items.map(item => ({
                name: item.productId?.brandName || "",
                realCategory: item.productId?.category || "",
                category: (item.productId as any)?.composition || item.productId?.category || "",
                composition: (item.productId as any)?.composition || "",
                packSize: item.packSize || (item.productId as any)?.packSize || "",
                mrp: item.mrp,
                purchasePrice: item.purchasePrice,
                quantity: item.quantity,
                gstRate: item.gstPercent,
                gstAmount: item.gstAmount / item.quantity,
                totalPrice: item.totalAmount / item.quantity,
                deliveryDate: item.deliveryDate ? formatDate(item.deliveryDate) : "",
                batchNo: item.batchNo,
                expiryDate: item.expiryDate ? formatDate(item.expiryDate) : ""
            })),
            finalAmount: purchase.netAmount,
            status: purchase.status, // Pass status for watermark
        };
    };


    /* ---------- Initial Load ---------- */
    useEffect(() => {
        fetchPurchaseHistory(1);
    }, []);

    /* ---------- Handle Page Change ---------- */
    const handlePageChange = (page: number) => {
        fetchPurchaseHistory(page);
    };

    return (
        <>
            <PageMeta title="Purchase History | CBO - MANMED" description="" />
            <PageBreadcrumb pageTitle="Purchase History" />

            <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                {/* Heading */}
                <div className="w-full bg-blue-600 dark:bg-blue-800 px-4 py-1.5 rounded-tl-lg rounded-tr-lg text-white flex justify-between items-center">
                    <span className="text-lg font-semibold dark:text-gray-100">
                        Purchase History
                    </span>
                    <button
                        onClick={() => navigate("/purchase-invoice")}
                        className="bg-white text-blue-600 px-4 py-1.5 text-sm rounded-md hover:bg-gray-100 transition font-medium"
                    >
                        + New Purchase
                    </button>
                </div>

                {/* Table Content */}
                <div className="p-4">
                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : purchases.length === 0 ? (
                        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                            No purchase history found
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
                                                PO Number
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Purchase Date
                                            </TableCell>
                                            <TableCell
                                                isHeader
                                                className="px-4 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b dark:border-gray-700"
                                            >
                                                Supplier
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
                                        {purchases.map((purchase, index) => (
                                            <TableRow
                                                key={purchase._id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition"
                                            >
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {(currentPage - 1) * 10 + index + 1}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 font-medium whitespace-nowrap">
                                                    {purchase.invoiceNo}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {/* <div className="flex items-center gap-1.5">
                                                        <BsCalendarDateFill
                                                            size={14}
                                                            className="text-blue-600"
                                                        /> */}
                                                    {formatDate(purchase.invoiceDate)}
                                                    {/* </div> */}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    <div>
                                                        <div className="font-medium whitespace-nowrap">
                                                            {purchase.supplierId.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                            {purchase.supplierId.contactPersons?.[0]?.name || "N/A"}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                                                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
                                                        {purchase.items.length} item
                                                        {purchase.items.length > 1 ? "s" : ""}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100 border-b dark:border-gray-700 whitespace-nowrap">
                                                    {formatCurrency(purchase.netAmount)}
                                                </TableCell>
                                                <TableCell className="px-4 py-2 text-xs border-b dark:border-gray-700">
                                                    <div className="flex justify-center gap-2">
                                                        <button
                                                            onClick={() => handleDownload(purchase)}
                                                            disabled={isDownloading === purchase._id}
                                                            className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-md transition"
                                                            title="Download PDF"
                                                        >
                                                            {isDownloading === purchase._id ? (
                                                                <div className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                                                            ) : (
                                                                <FiDownload size={16} />
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => handleView(purchase)}
                                                            className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition"
                                                            title="View Details"
                                                        >
                                                            <FiEye size={16} />
                                                        </button>

                                                                                    {purchase.status !== "COMPLETED" && purchase.status !== "CANCELLED" && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleEdit(purchase)}
                                                                    className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-md transition"
                                                                    title="Edit Purchase"
                                                                >
                                                                    <FiEdit size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(purchase._id)}
                                                                    className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition"
                                                                    title="Cancel Purchase"
                                                                >
                                                                    <MdCancel size={18} />
                                                                </button>
                                                            </>
                                                        )}
                                                        {purchase.status === "CANCELLED" && (
                                                            <button
                                                                onClick={() => handleUncancel(purchase._id)}
                                                                className="p-1 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-md transition"
                                                                title="Uncancel Purchase"
                                                            >
                                                                <MdRestore size={18} />
                                                            </button>
                                                        )}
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
            {showViewModal && selectedPurchase && (
                <PurchaseModal
                    purchase={selectedPurchase}
                    onClose={() => setShowViewModal(false)}
                    onEdit={handleEdit}
                    viewType="order"
                />
            )}
        </>
    );
};

export default PurchaseHistory;
