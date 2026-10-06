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
import SearchableSelect from "../../../components/common/SearchableSelect";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";
import { getCachedList, setCachedList } from "../../../helper/sessionCache";

/* ---------- Reusable Components ---------- */
import PurchaseModal from "../../../components/PurchaseInvoiceComp/PurchaseModal";
import { formatMonthYear, formatExpiryInMonths } from "../../../helper/dateUtils";
import { pdf } from "@react-pdf/renderer";
import PurchaseEntryPDF from "../PurchaseInvoice/PurchaseEntryPDF";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";

/* ---------- Icons ---------- */
import { FiEye, FiPlus, FiEdit, FiDownload, FiTrash2 } from "react-icons/fi";

/* ---------- Interfaces ---------- */
interface PurchaseItem {
  productId: {
    _id: string;
    brandName: string;
    category?: string;
    composition?: string;
    specification?: string;
    packSize?: string;
    hsnCode?: string;
  };
  composition?: string;
  specification?: string;
  category?: string;
  packSize: string;
  hsnCode?: string;
  quantity: number;
  caseLot?: number;
  freeQuantity?: number;
  mrp: number;
  purchasePrice: number;
  gstPercent: number;
  cgstPercent?: number;
  sgstPercent?: number;
  igstPercent?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  igstAmount?: number;
  gstAmount: number;
  taxableAmount?: number;
  totalAmount: number;
  deliveryDate: string;
  batchNo: string;
  expiryDate: string;
  itemCode?: string;
  manufacturingDate?: string;
  _id: string;
}

interface Purchase {
  _id: string;
  invoiceNo: string;
  purchaseEntryNo?: string;
  receivedAmount?: number;
  invoiceDate: string;
  entryDate?: string;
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
  supplierInfo?: {
    name?: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    dlNo?: string;
    address?: string;
    pincode?: string;
    gstin?: string;
    cin?: string;
  };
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
  items?: PurchaseItem[];
  itemCount?: number;
  grossAmount: number;
  totalGST: number;
  netAmount: number;
  cylinderCharges?: { hsnCode: string; gstRate: number; rate: number; gstAmount: number; totalAmount: number };
  status: "PENDING" | "PARTIAL" | "COMPLETED" | "CANCELLED";
  hasSales?: boolean;
  poId?: string;
  entryId?: string;
  isEntry?: boolean;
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

const PurchaseEntryList = () => {
  const navigate = useNavigate();

  /* ---------- States ---------- */
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(
    null,
  );
  const [showViewModal, setShowViewModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  // Pending POs for creating new entry
  const [pendingPOs, setPendingPOs] = useState<
    { value: string; label: string }[]
  >([]);
  const [selectedPendingPO, setSelectedPendingPO] = useState("");

  /* ---------- Fetch Pending POs ---------- */
  const fetchPendingPOs = async () => {
    const cached = getCachedList("pending_pos");
    if (cached) {
      setPendingPOs(cached);
      return;
    }

    try {
      const response = await axiosInstance.get(
        `${BACKEND_URL}/purchases?status=PENDING&limit=100`, // PENDING = Waiting for Entry
        {
        },
      );
      const options = response.data.data.map((po: Purchase) => ({
        value: po._id,
        label: `${po.invoiceNo} - ${formatMonthYear(po.invoiceDate)}`,
      }));
      setCachedList("pending_pos", options);
      setPendingPOs(options);
    } catch (error) {
      console.error("Error fetching pending POs", error);
    }
  };

  /* ---------- Fetch Purchase History (Completed Entries) ---------- */
  const fetchPurchaseHistory = async (page: number = 1) => {
    setLoading(true);
    try {
      // Only fetch COMPLETED (Entry Done)
      const response = await axiosInstance.get<PurchaseHistoryResponse>(
        `${BACKEND_URL}/purchases?page=${page}&limit=10&status=COMPLETED`);

      setPurchases(response.data.data);
      setCurrentPage(response.data.pagination.page);
      setTotalPages(response.data.pagination.pages);
      setTotalItems(response.data.pagination.total);
    } catch (error: any) {
      Swal.fire({
        text:
          error?.response?.data?.message ||
          "Error while fetching purchase list",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEntry = () => {
    if (!selectedPendingPO) {
      Swal.fire("Error", "Please select a Purchase Order first", "warning");
      return;
    }
    navigate(`/purchase-invoice?entry=true&id=${selectedPendingPO}`);
  };

  /* ---------- Handle View ---------- */

  const handleView = async (purchase: Purchase) => {
    const poId = purchase.poId || purchase._id;
    const entryId = purchase.isEntry ? purchase._id : "";
    const cacheKey = `purchase_detail_${poId}_${entryId || ""}`;

    const cachedData = getCachedList(cacheKey);
    if (cachedData) {
      setSelectedPurchase(cachedData);
      setShowViewModal(true);
      return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `${BACKEND_URL}/purchases/${poId}${entryId ? `?entryId=${entryId}` : ""}`,
        {

        },
      );
      if (res.data.success) {
        const fullDetails = {
          ...res.data.data,
          poId,
          entryId,
          isEntry: Boolean(entryId),
          hasSales: purchase.hasSales,
        };
        setCachedList(cacheKey, fullDetails);
        setSelectedPurchase(fullDetails);
        setShowViewModal(true);
      }
    } catch (err) {
      Swal.fire("Error", "Failed to fetch purchase details", "error");
    } finally {
      setLoading(false);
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

  /* ---------- Initial Load ---------- */
  useEffect(() => {
    fetchPurchaseHistory(1);
    fetchPendingPOs();
  }, []);

  /* ---------- Handle Page Change ---------- */
  const handlePageChange = (page: number) => {
    fetchPurchaseHistory(page);
  };

  const handleEdit = (purchaseId: string) => {
    const poId = selectedPurchase?.poId || purchaseId;
    const entryId = selectedPurchase?.entryId;
    navigate(
      `/purchase-invoice?entry=true&id=${poId}${entryId ? `&entryId=${entryId}` : ""}&editEntry=true`,
    );
  };

  const mapToEntryPDFData = (purchase: Purchase): PDFPurchaseData => ({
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
      name: purchase.deliveryInfo?.name || purchase.warehouseId?.name || "",
      address: purchase.deliveryInfo?.address || "",
      gstin: purchase.deliveryInfo?.gstin || "",
      cin: purchase.deliveryInfo?.cin || "",
      dlNo1: purchase.deliveryInfo?.dlNo1 || "",
      dlNo2: purchase.deliveryInfo?.dlNo2 || "",
      phone: purchase.deliveryInfo?.phone || "",
      email: purchase.deliveryInfo?.email || "",
      contactPerson: purchase.deliveryInfo?.contactPerson || "",
      pincode: "",
    },
    purchaseOrderNumber: purchase.invoiceNo,
    purchaseEntryNumber: purchase.purchaseEntryNo || "",
    purchaseDate: purchase.invoiceDate,
    deliveryDate: (purchase as any).deliveryDate || purchase.items?.[0]?.deliveryDate || "",
    entryDate: purchase.entryDate || purchase.updatedAt,
    paymentTerms: purchase.paymentTerms || "",
    status: purchase.status,
    finalAmount: purchase.netAmount,
    grossAmount: purchase.grossAmount,
    totalGST: purchase.totalGST,
    cylinderCharges: purchase.cylinderCharges,
    items: (purchase.items || []).map((item) => {
      const taxableAmount =
        item.taxableAmount !== undefined
          ? item.taxableAmount
          : Number(item.purchasePrice || 0) * Number(item.quantity || 0);
      const gstAmount =
        item.gstAmount !== undefined
          ? item.gstAmount
          : (taxableAmount * Number(item.gstPercent || 0)) / 100;

      return {
        name: item.productId?.brandName || "",
        productCode: item.productId?.hsnCode || "",
        hsnCode: item.hsnCode || item.productId?.hsnCode || "",
        batchNumber: item.batchNo || "",
        itemCode: item.itemCode || "",
        deliveryDate: item.deliveryDate,
        manufacturingDate: item.manufacturingDate || "",
        expiryDate: formatExpiryInMonths(item.expiryDate, item.manufacturingDate),
        composition: item.composition || item.productId?.composition || "",
        specification: item.specification || item.productId?.specification || "",
        category: item.category || item.productId?.category || "",
        packSize: item.packSize || item.productId?.packSize || "",
        mrp: Number(item.mrp || 0),
        purchasePrice: Number(item.purchasePrice || 0),
        quantity: Number(item.quantity || 0),
        caseLot: Number(item.caseLot || 1),
        freeQuantity: Number(item.freeQuantity || 0),
        gstPercent: Number(item.gstPercent || 0),
        cgstPercent: Number(item.cgstPercent || 0),
        sgstPercent: Number(item.sgstPercent || 0),
        igstPercent: Number(item.igstPercent || 0),
        cgstAmount: Number(item.cgstAmount || 0),
        sgstAmount: Number(item.sgstAmount || 0),
        igstAmount: Number(item.igstAmount || 0),
        gstAmount: Number(gstAmount || 0),
        taxableAmount: Number(taxableAmount || 0),
        totalAmount: Number(item.totalAmount || taxableAmount + gstAmount || 0),
      };
    }),
  });

  const handleDownload = async (purchase: Purchase) => {
    try {
      setIsDownloading(purchase._id);
      const poId = purchase.poId || purchase._id;
      const entryId = purchase.isEntry ? purchase._id : purchase.entryId || "";
      const res = await axiosInstance.get(
        `${BACKEND_URL}/purchases/${poId}${entryId ? `?entryId=${entryId}` : ""}`,
        {

        },
      );

      if (res.data.success) {
        const fullData = {
          ...res.data.data,
          poId,
          entryId,
          isEntry: Boolean(entryId),
        };
        const blob = await pdf(
          <PurchaseEntryPDF data={mapToEntryPDFData(fullData)} />,
        ).toBlob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `PurchaseEntry_${fullData.purchaseEntryNo || purchase.purchaseEntryNo || purchase._id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to download purchase entry PDF", "error");
    } finally {
      setIsDownloading(null);
    }
  };

  const columns = [
    {
      key: "sno",
      header: "S.No",
      className: "w-[5%] text-center",
      render: (_: any, index?: number) => ((currentPage - 1) * 10 + (index ?? 0) + 1)
    },
    {
      key: "entryNo",
      header: "Entry No",
      className: "w-[17%]",
      render: (purchase: any) => (
        <span className="font-bold text-blue-600 dark:text-blue-400 block truncate" title={purchase.purchaseEntryNo || "-"}>
          {purchase.purchaseEntryNo || "-"}
        </span>
      )
    },
    {
      key: "invoiceNo",
      header: "PO Number",
      className: "w-[17%]",
      render: (purchase: any) => (
        <span className="font-medium text-slate-900 dark:text-white block truncate" title={purchase.invoiceNo}>
          {purchase.invoiceNo}
        </span>
      )
    },
    {
      key: "entryDate",
      header: "Entry Date",
      className: "w-[12%]",
      render: (purchase: any) => formatDate(purchase.entryDate || purchase.invoiceDate)
    },
    {
      key: "items",
      header: "Items",
      className: "w-[18%]",
      render: (purchase: any) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Badge variant="blue">
            {purchase.itemCount ?? purchase.items?.length ?? 0} item{(purchase.itemCount ?? purchase.items?.length ?? 0) !== 1 ? "s" : ""}
          </Badge>
          {purchase.status === "PARTIAL" && <Badge variant="orange">Partial</Badge>}
          {purchase.status === "COMPLETED" && <Badge variant="green">Completed</Badge>}
        </div>
      )
    },
    {
      key: "amount",
      header: "Amount",
      className: "w-[16%] font-semibold text-slate-900 dark:text-white",
      render: (purchase: any) => formatCurrency(purchase.receivedAmount || purchase.netAmount)
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-[15%] text-center",
      render: (purchase: any) => (
        <div className="flex items-center justify-center gap-1.5">
          <button
            onClick={() => handleView(purchase)}
            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer"
            title="View Details"
          >
            <FiEye size={16} />
          </button>
          {!purchase.hasSales && (
            <button
              onClick={() => {
                const poId = purchase.poId || purchase._id;
                const entryId = purchase.isEntry ? purchase._id : "";
                navigate(
                  `/purchase-invoice?entry=true&id=${poId}${entryId ? `&entryId=${entryId}` : ""}&editEntry=true`
                );
              }}
              className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-lg transition-colors cursor-pointer"
              title="Edit Entry"
            >
              <FiEdit size={16} />
            </button>
          )}
          {!purchase.hasSales && (
            <button
              onClick={() => {
                Swal.fire({
                  title: "Delete Entry?",
                  text: "This will revert the stock and delete this entry. PO status will be reset to Pending.",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonColor: "#d33",
                  cancelButtonColor: "#3085d6",
                  confirmButtonText: "Yes, Delete it!",
                }).then(async (result) => {
                  if (result.isConfirmed) {
                    try {
                      setLoading(true);
                      const targetId = purchase.poId || purchase._id;
                      const entryParam = purchase.isEntry ? `?entryId=${purchase._id}` : "";
                      await axiosInstance.delete(`${BACKEND_URL}/purchases/${targetId}/entry${entryParam}`);
                      Swal.fire("Deleted!", "Purchase entry has been deleted.", "success");
                      fetchPurchaseHistory(currentPage);
                      fetchPendingPOs();
                    } catch (err: any) {
                      Swal.fire("Error", err?.response?.data?.message || "Failed to delete entry", "error");
                    } finally {
                      setLoading(false);
                    }
                  }
                });
              }}
              className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
              title="Delete Entry"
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
      <PageMeta title="Purchase Entry | CBO - MANMED" description="" />
      <PageBreadcrumb pageTitle="Purchase Entry" />

      <div className="space-y-3.5">
        {/* Header with Create Entry Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-700 dark:bg-slate-800 p-3 sm:px-4 sm:py-2.5 rounded-t-xl text-white border-b border-slate-600/50 dark:border-slate-700/80 shadow-2xs min-h-[52px]">
          <span className="text-base font-bold tracking-tight text-white dark:text-slate-100">
            Purchase Entry History
          </span>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center w-full sm:w-auto">
            <div className="w-full sm:w-60">
              <SearchableSelect
                placeholder="Select Pending PO..."
                value={selectedPendingPO}
                onChange={(val) => setSelectedPendingPO(val)}
                options={pendingPOs}
                className="w-full text-slate-900"
              />
            </div>
            <button
              onClick={handleCreateEntry}
              disabled={!selectedPendingPO}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 bg-white text-slate-800 font-semibold text-xs rounded-lg shadow-sm hover:bg-slate-100 transition cursor-pointer shrink-0 ${!selectedPendingPO ? "opacity-50 cursor-not-allowed" : ""
                }`}
            >
              <FiPlus size={14} />
              Create Entry
            </button>
          </div>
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
          viewType="entry"
        />
      )}
    </>
  );
};

export default PurchaseEntryList;
