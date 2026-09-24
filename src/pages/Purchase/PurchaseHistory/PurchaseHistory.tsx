import { useEffect, useState } from "react";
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

/* ---------- Reusable Components ---------- */
import PurchaseModal, {
  PurchaseModalType,
} from "../../../components/PurchaseInvoiceComp/PurchaseModal";

/* ---------- Icons ---------- */
import { FiEdit, FiEye, FiDownload, FiPlus, FiTrash2 } from "react-icons/fi";
import { pdf } from "@react-pdf/renderer";
// import InvoicePDF from "../PurchaseInvoice/InvoicePDF";
import UpdatedInvoice from "../PurchaseInvoice/UpdateInvoice";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";
import { formatExpiryInMonths } from "../../../helper/dateUtils";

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
    specification?: string;
    packSize?: string;
    gstPercent?: number;
  };
  specification?: string;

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
  deliveryDate?: string;
  expiryDate?: string;
  batchNo?: string;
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
      const response = await axiosInstance.get<PurchaseHistoryResponse>(
        `${BACKEND_URL}/purchases?page=${page}&limit=10`);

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
          await axiosInstance.delete(`${BACKEND_URL}/purchases/${purchaseId}`);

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
      const res = await axiosInstance.get(`${BACKEND_URL}/purchases/${purchase._id}`, {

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
      const res = await axiosInstance.get(`${BACKEND_URL}/purchases/${purchase._id}`, {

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
      deliveryDate: (purchase as any).deliveryDate ? formatDate((purchase as any).deliveryDate) : (purchase.items?.[0] as any)?.deliveryDate ? formatDate((purchase.items?.[0] as any)?.deliveryDate) : "",

      items: (purchase.items || []).map((item) => ({
        // Product Info
        name: item.productId?.brandName || "",
        productCode:
          (item.productId as any)?.productCode || item.productId?.hsnCode || "",
        composition: (item.productId as any)?.composition || "",
        specification: item.specification || (item.productId as any)?.specification || "",
        category: item.productId?.category || "",
        packSize: item.productId?.packSize || "",

        // Pricing
        mrp: item.mrp,
        purchasePrice: item.purchasePrice,
        quantity: item.quantity,
        caseLot: item.caseLot || 1,
        freeQuantity: item.freeQuantity || 0,

        // Dates
        expiryDate: formatExpiryInMonths(item.expiryDate, (item as any).manufacturingDate),
        deliveryDate: item.deliveryDate ? formatDate(item.deliveryDate) : "",
        batchNo: item.batchNo || "",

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

  const columns = [
    {
      key: "sno",
      header: "S.No",
      className: "w-[5%] text-center",
      render: (_: any, index?: number) => ((currentPage - 1) * 10 + (index ?? 0) + 1)
    },
    {
      key: "invoiceNo",
      header: "PO Number",
      className: "w-[16%]",
      render: (purchase: any) => <span className="font-bold text-blue-600 dark:text-blue-400 block truncate">{purchase.invoiceNo}</span>
    },
    {
      key: "invoiceDate",
      header: "Purchase Date",
      className: "w-[12%]",
      render: (purchase: any) => formatDate(purchase.invoiceDate)
    },
    {
      key: "supplier",
      header: "Supplier",
      className: "w-[32%]",
      render: (purchase: any) => (
        <span className="font-medium text-slate-900 dark:text-white truncate block" title={purchase.supplierId?.name || "N/A"}>
          {purchase.supplierId?.name || "N/A"}
        </span>
      )
    },
    {
      key: "items",
      header: "Items",
      className: "w-[10%]",
      render: (purchase: any) => (
        <Badge variant="blue">
          {purchase.itemCount ?? purchase.items?.length ?? 0} item{(purchase.itemCount ?? purchase.items?.length ?? 0) !== 1 ? "s" : ""}
        </Badge>
      )
    },
    {
      key: "netAmount",
      header: "Amount",
      className: "w-[13%] font-semibold text-slate-900 dark:text-white",
      render: (purchase: any) => formatCurrency(purchase.netAmount)
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-[12%] text-center",
      render: (purchase: any) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => handleView(purchase)}
            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer"
            title="View Details"
          >
            <FiEye size={16} />
          </button>
          {purchase.status !== "COMPLETED" && (
            <button
              onClick={() => handleEdit(purchase._id, purchase.status)}
              className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-lg transition-colors cursor-pointer"
              title="Edit Purchase"
            >
              <FiEdit size={16} />
            </button>
          )}
          {purchase.status !== "COMPLETED" && purchase.status === "PENDING" && (
            <button
              onClick={() => handleDelete(purchase._id)}
              className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
              title="Delete Purchase"
            >
              <FiTrash2 size={16} />
            </button>
          )}
          <button
            onClick={() => handleDownload(purchase)}
            disabled={isDownloading === purchase._id}
            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            title="Download PDF"
          >
            {isDownloading === purchase._id ? (
              <div className="w-4 h-4 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
            ) : (
              <FiDownload size={16} />
            )}
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      <PageMeta title="Purchase Orders | CBO - MANMED" description="View and manage purchase orders" />
      <PageBreadcrumb pageTitle="Purchase History" />

      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-700 dark:bg-slate-800 p-3 sm:px-4 sm:py-2.5 rounded-t-xl text-white border-b border-slate-600/50 dark:border-slate-700/80 shadow-2xs min-h-[52px]">
          <span className="text-base font-bold tracking-tight text-white dark:text-slate-100">Purchase History</span>
          <button
            onClick={() => navigate("/purchase-invoice")}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 bg-white text-slate-800 font-semibold text-xs rounded-lg shadow-sm hover:bg-slate-100 transition cursor-pointer shrink-0 w-full sm:w-auto"
          >
            <FiPlus size={14} /> New Purchase
          </button>
        </div>

        {/* Shared DataTable Primitive */}
        <DataTable data={purchases} columns={columns} loading={loading} actions={false} />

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
