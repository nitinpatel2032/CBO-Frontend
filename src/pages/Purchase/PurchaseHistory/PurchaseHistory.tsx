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
import { getCachedList, setCachedList } from "../../../helper/sessionCache";

/* ---------- Reusable Components ---------- */
import PurchaseModal, {
  PurchaseModalType,
} from "../../../components/PurchaseInvoiceComp/PurchaseModal";

/* ---------- Icons ---------- */
import { FiEdit, FiEye, FiDownload, FiPlus } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { pdf } from "@react-pdf/renderer";
// import InvoicePDF from "../PurchaseInvoice/InvoicePDF";
import UpdatedInvoice from "../PurchaseInvoice/UpdateInvoice";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";

// import { BsCalendarDateFill } from "react-icons/bs";

/* ---------- Interfaces ---------- */
interface PurchaseOrderItem {
  productId: {
    _id: string;
    brandName: string;
    genericName?: string;
    category?: string;
    hsnCode?: string;
    composition?: string;
    packSize?: string;
    gstPercent?: number;
  };

  // Quantity
  quantity: number;
  freeQuantity: number;
  caseLot: number;

  // Pricing
  purchasePrice: number;
  mrp: number;

  // GST
  gstPercent: number;
  gstAmount: number;

  cgstPercent: number;
  sgstPercent: number;
  igstPercent: number;

  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;

  // Amounts
  taxableAmount: number;
  totalAmount: number;

  // Inventory
  receivedQuantity: number;
}

interface SupplierInfo {
  name?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  dlNo?: string;
  address?: string;
  pincode?: string;
  gstin?: string;
  cin?: string;
}

interface DeliveryInfo {
  name?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  pincode?: string;
  gstin?: string;
  cin?: string;
  dlNo1?: string;
  dlNo2?: string;
}

export interface Purchase {
  _id: string;

  // populated refs
  supplierId: {
    _id: string;
    name: string;
    gstin?: string;
    address?: string;
    pincode?: string;
    drugLicenseNo?: string;
    paymentTermsDays?: number;
    contactPersons?: { name: string; phone?: string; email?: string }[];
  };
  warehouseId: {
    _id: string;
    name: string;
    code?: string;
  };

  invoiceNo: string;
  invoiceDate: string;

  supplierInfo: SupplierInfo;
  deliveryInfo: DeliveryInfo;

  paymentTerms: string;

  items?: PurchaseOrderItem[];
  itemCount?: number;

  grossAmount: number;
  totalGST: number;
  netAmount: number;

  status: "PENDING" | "PARTIAL" | "COMPLETED" | "CANCELLED";

  paidAmount: number;
  dueAmount: number;

  isDeleted: boolean;
  createdBy?: string;
  updatedBy?: string;

  createdAt: string;
  updatedAt: string;

  // frontend-computed extras (attached by getAllPurchases)
  hasSales?: boolean;
  purchaseEntryNo?: string;
  receivedAmount?: number;
  entries?: any[];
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
  const [selectedPurchase, setSelectedPurchase] =
    useState<PurchaseModalType | null>(null);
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
        },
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

  /* ---------- Delete Purchase ---------- */
  const handleDelete = async (purchaseId: string) => {
    Swal.fire({
      title: "Delete Purchase?",
      text: "This will permanently remove the purchase order. You cannot undo this.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${BACKEND_URL}/purchases/${purchaseId}`, {
            headers: {
              Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
            },
          });

          Swal.fire({
            text: "Purchase deleted successfully!",
            icon: "success",
          });

          // Refresh the list
          fetchPurchaseHistory(currentPage);
        } catch (error: any) {
          Swal.fire({
            text:
              error?.response?.data?.message || "Error while deleting purchase",
            icon: "error",
          });
        }
      }
    });
  };

  /* ---------- Handle Edit ---------- */
  const handleEdit = (purchaseId: string, status: string) => {
    // If entry is already done, go to Entry Edit mode
    if (status === "COMPLETED") {
      navigate(`/purchase-invoice?entry=true&id=${purchaseId}&editEntry=true`);
    } else {
      // Otherwise go to PO Edit mode
      navigate(`/purchase-invoice?edit=true&id=${purchaseId}`);
    }
  };

  /* ---------- Handle View ---------- */

  const handleView = async (purchase: Purchase) => {
    const cacheKey = `purchase_detail_${purchase._id}`;
    const cachedData = getCachedList(cacheKey);
    if (cachedData) {
      setSelectedPurchase(cachedData);
      setShowViewModal(true);
      return;
    }

    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/purchases/${purchase._id}`, {
        headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` },
      });
      if (res.data.success) {
        setCachedList(cacheKey, res.data.data);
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
        const blob = await pdf(
          <UpdatedInvoice data={mapToPDFData(fullData)} />,
        ).toBlob();

        // 3. Trigger Download
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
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

  const mapToPDFData = (purchase: Purchase): PDFPurchaseData => {
    return {
      supplierInfo: {
        name: purchase.supplierInfo?.name || purchase.supplierId?.name || "",
        address:
          purchase.supplierInfo?.address || purchase.supplierId?.address || "",
        gstin: purchase.supplierInfo?.gstin || purchase.supplierId?.gstin || "",
        cin: purchase.supplierInfo?.cin || "",
        dlNo:
          purchase.supplierInfo?.dlNo ||
          purchase.supplierId?.drugLicenseNo ||
          "",
        phone:
          purchase.supplierInfo?.phone ||
          purchase.supplierId?.contactPersons?.[0]?.phone ||
          "",
        email:
          purchase.supplierInfo?.email ||
          purchase.supplierId?.contactPersons?.[0]?.email ||
          "",
        contactPerson:
          purchase.supplierInfo?.contactPerson ||
          purchase.supplierId?.contactPersons?.[0]?.name ||
          "",
        pincode: purchase.supplierInfo?.pincode || "",
      },

      deliveryInfo: {
        name: purchase.deliveryInfo?.name || "",
        address: purchase.deliveryInfo?.address || "",
        gstin: purchase.deliveryInfo?.gstin || "",
        cin: purchase.deliveryInfo?.cin || "",
        dlNo1: purchase.deliveryInfo?.dlNo1 || "",
        dlNo2: purchase.deliveryInfo?.dlNo2 || "",
        phone: purchase.deliveryInfo?.phone || "",
        email: purchase.deliveryInfo?.email || "",
        contactPerson: purchase.deliveryInfo?.contactPerson || "",
        pincode: purchase.deliveryInfo?.pincode || "",
      },

      purchaseOrderNumber: purchase.invoiceNo,
      purchaseDate: purchase.invoiceDate,
      paymentTerms: purchase.paymentTerms || "",
      status: purchase.status,
      finalAmount: purchase.netAmount,
      grossAmount: purchase.grossAmount,
      totalGST: purchase.totalGST,

      items: (purchase.items || []).map((item) => ({
        // Product Info
        name: item.productId?.brandName || "",
        productCode:
          (item.productId as any)?.productCode || item.productId?.hsnCode || "",
        composition: (item.productId as any)?.composition || "",
        specification: (item.productId as any)?.specification || "",
        category: item.productId?.category || "",
        packSize: item.productId?.packSize || "",

        // Pricing
        mrp: item.mrp,
        purchasePrice: item.purchasePrice,
        quantity: item.quantity,
        caseLot: item.caseLot || 1,
        freeQuantity: item.freeQuantity || 0,

        // Dates
        // expiryDate: item.expiryDate ? formatDate(item.expiryDate) : "",
        // deliveryDate: item.deliveryDate ? formatDate(item.deliveryDate) : "",
        // batchNo: item.batchNo || "",

        gstPercent: item.gstPercent,

        cgstPercent: item.cgstPercent,
        sgstPercent: item.sgstPercent,
        igstPercent: item.igstPercent,

        cgstAmount: item.cgstAmount,
        sgstAmount: item.sgstAmount,
        igstAmount: item.igstAmount,

        gstAmount: item.gstAmount,

        // Amounts — all from backend
        taxableAmount: item.taxableAmount,
        totalAmount: item.totalAmount,
      })),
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
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-blue-600 bg-white transition font-medium text-sm hover:bg-gray-100"
          >
            <FiPlus size={16} />
            New Purchase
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
              No Purchase Records Found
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
                              {purchase.supplierId?.name || "N/A"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                          <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
                            {purchase.itemCount ?? purchase.items?.length ?? 0} item
                            {(purchase.itemCount ?? purchase.items?.length ?? 0) !== 1 ? "s" : ""}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100 border-b dark:border-gray-700 whitespace-nowrap">
                          {formatCurrency(purchase.netAmount)}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs border-b dark:border-gray-700">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleView(purchase)}
                              className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition"
                              title="View Details"
                            >
                              <FiEye size={16} />
                            </button>

                            {purchase.status !== "COMPLETED" && (
                              <>
                                <button
                                  onClick={() =>
                                    handleEdit(purchase._id, purchase.status)
                                  }
                                  className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-md transition"
                                  title="Edit Purchase"
                                >
                                  <FiEdit size={16} />
                                </button>
                                {/* Show Delete only if Pending */}
                                {purchase.status === "PENDING" && (
                                  <button
                                    onClick={() => handleDelete(purchase._id)}
                                    className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition"
                                    title="Delete Purchase"
                                  >
                                    <MdDelete size={18} />
                                  </button>
                                )}
                              </>
                            )}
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
