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
import PurchaseModal from "../../../components/PurchaseInvoiceComp/PurchaseModal";
import { formatMonthYear } from "../../../helper/dateUtils";
import { pdf } from "@react-pdf/renderer";
import PurchaseEntryPDF from "../PurchaseInvoice/PurchaseEntryPDF";
import { PDFPurchaseData } from "../../../types/purchaseInvoice.type";

/* ---------- Icons ---------- */
import { FiEye, FiPlus, FiEdit, FiDownload } from "react-icons/fi";
import { MdDelete } from "react-icons/md";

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
      const response = await axios.get(
        `${BACKEND_URL}/purchases?status=PENDING&limit=100`, // PENDING = Waiting for Entry
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
          },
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
      const response = await axios.get<PurchaseHistoryResponse>(
        `${BACKEND_URL}/purchases?page=${page}&limit=10&status=COMPLETED`,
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
      const res = await axios.get(
        `${BACKEND_URL}/purchases/${poId}${entryId ? `?entryId=${entryId}` : ""}`,
        {
          headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` },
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
    entryDate: purchase.entryDate || purchase.updatedAt,
    paymentTerms: purchase.paymentTerms || "",
    status: purchase.status,
    finalAmount: purchase.netAmount,
    grossAmount: purchase.grossAmount,
    totalGST: purchase.totalGST,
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
        expiryDate: item.expiryDate || "",
        composition: item.productId?.composition || "",
        specification: item.productId?.specification || "",
        category: item.productId?.category || "",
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
      const res = await axios.get(
        `${BACKEND_URL}/purchases/${poId}${entryId ? `?entryId=${entryId}` : ""}`,
        {
          headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` },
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

  return (
    <>
      <PageMeta title="Purchase Entry | CBO - MANMED" description="" />
      <PageBreadcrumb pageTitle="Purchase Entry" />

      <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Header with Create Entry Controls */}
        <div className="w-full bg-blue-600 dark:bg-blue-800 px-4 py-1.5 rounded-tl-lg rounded-tr-lg text-white flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="text-lg font-semibold dark:text-gray-100">
            Purchase Entry List
          </span>

          <div className="flex gap-2 items-center w-full sm:w-auto">
            <select
              value={selectedPendingPO}
              onChange={(e) => setSelectedPendingPO(e.target.value)}
              className="bg-white text-gray-800 text-sm rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 w-full sm:w-64"
            >
              <option value="">Select Pending PO...</option>
              {pendingPOs.map((po) => (
                <option key={po.value} value={po.value}>
                  {po.label}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreateEntry}
              disabled={!selectedPendingPO}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-blue-600 bg-white transition font-medium text-sm hover:bg-gray-100
                             ${!selectedPendingPO ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <FiPlus size={16} />
              Create Entry
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="p-4">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-20 text-gray-500 dark:text-gray-400">
              No purchase found
            </div>
          ) : (
            <>
              {/* Desktop View - Table */}
              <div className="hidden md:block overflow-x-auto">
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
                        Entry No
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
                        <TableCell className="px-4 py-2 text-xs dark:text-gray-300 border-b dark:border-gray-700 font-bold text-blue-600">
                          {purchase.purchaseEntryNo || "-"}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 font-medium">
                          {purchase.invoiceNo}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                          {formatDate(purchase.invoiceDate)}
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 min-w-[150px]">
                          <div>
                            <div className="font-medium">
                              {purchase.supplierId?.name || "N/A"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b dark:border-gray-700 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full text-[10px] font-medium w-fit text-center">
                              {purchase.itemCount ?? purchase.items?.length ?? 0} item
                              {(purchase.itemCount ?? purchase.items?.length ?? 0) !== 1 ? "s" : ""}
                            </span>
                            {purchase.status === "PARTIAL" && (
                              <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-2 py-0.5 rounded-full text-[10px] font-medium w-fit text-center">
                                Partial
                              </span>
                            )}
                            {purchase.status === "COMPLETED" && (
                              <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full text-[10px] font-medium w-fit text-center">
                                Completed
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100 border-b dark:border-gray-700 whitespace-nowrap">
                          {formatCurrency(
                            purchase.receivedAmount || purchase.netAmount,
                          )}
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
                            <button
                              onClick={() => handleDownload(purchase)}
                              disabled={isDownloading === purchase._id}
                              className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-md transition disabled:opacity-60"
                              title="Download PDF"
                            >
                              {isDownloading === purchase._id ? (
                                <div className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                              ) : (
                                <FiDownload size={16} />
                              )}
                            </button>

                            {!purchase.hasSales && (
                              <>
                                <button
                                  onClick={() => {
                                    const poId = purchase.poId || purchase._id;
                                    const entryId = purchase.isEntry
                                      ? purchase._id
                                      : "";
                                    navigate(
                                      `/purchase-invoice?entry=true&id=${poId}${entryId ? `&entryId=${entryId}` : ""}&editEntry=true`,
                                    );
                                  }}
                                  className="p-1 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-md transition"
                                  title="Edit Entry"
                                >
                                  <FiEdit size={16} />
                                </button>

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
                                          await axios.delete(
                                            `${BACKEND_URL}/purchases/${purchase._id}/entry`,
                                            {
                                              headers: {
                                                Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                                              },
                                            },
                                          );
                                          Swal.fire(
                                            "Deleted!",
                                            "Purchase entry has been deleted.",
                                            "success",
                                          );
                                          fetchPurchaseHistory(currentPage);
                                          fetchPendingPOs();
                                        } catch (err: any) {
                                          Swal.fire(
                                            "Error",
                                            err?.response?.data?.message ||
                                              "Failed to delete entry",
                                            "error",
                                          );
                                        } finally {
                                          setLoading(false);
                                        }
                                      }
                                    });
                                  }}
                                  className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition"
                                  title="Delete Entry"
                                >
                                  <MdDelete size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile View - Cards */}
              <div className="md:hidden flex flex-col gap-4">
                {purchases.map((purchase) => (
                  <div
                    key={purchase._id}
                    className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          {purchase.purchaseEntryNo || "-"}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          PO: {purchase.invoiceNo}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                          {formatDate(purchase.invoiceDate)}
                        </span>
                        {purchase.status === "PARTIAL" && (
                          <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 px-2 py-0.5 rounded-full text-[10px] font-medium w-fit">
                            Partial
                          </span>
                        )}
                        {purchase.status === "COMPLETED" && (
                          <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-0.5 rounded-full text-[10px] font-medium w-fit">
                            Completed
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="font-medium text-sm text-gray-800 dark:text-gray-200">
                        {purchase.supplierId?.name || "N/A"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {purchase.itemCount ?? purchase.items?.length ?? 0} items
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="font-bold text-gray-900 dark:text-white">
                        {formatCurrency(
                          purchase.receivedAmount || purchase.netAmount,
                        )}
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleView(purchase)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FiEye size={18} />
                        </button>
                        <button
                          onClick={() => handleDownload(purchase)}
                          disabled={isDownloading === purchase._id}
                          className="text-purple-600 hover:text-purple-800 disabled:opacity-60"
                        >
                          {isDownloading === purchase._id ? (
                            <div className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                          ) : (
                            <FiDownload size={18} />
                          )}
                        </button>
                        {!purchase.hasSales && (
                          <>
                            <button
                              onClick={() =>
                                navigate(
                                  `/purchase-invoice?entry=true&id=${purchase._id}&editEntry=true`,
                                )
                              }
                              className="text-yellow-600 hover:text-yellow-800"
                            >
                              <FiEdit size={18} />
                            </button>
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
                                      await axios.delete(
                                        `${BACKEND_URL}/purchases/${purchase._id}/entry`,
                                        {
                                          headers: {
                                            Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                                          },
                                        },
                                      );
                                      Swal.fire(
                                        "Deleted!",
                                        "Purchase entry has been deleted.",
                                        "success",
                                      );
                                      fetchPurchaseHistory(currentPage);
                                      fetchPendingPOs();
                                    } catch (err: any) {
                                      Swal.fire(
                                        "Error",
                                        err?.response?.data?.message ||
                                          "Failed to delete entry",
                                        "error",
                                      );
                                    } finally {
                                      setLoading(false);
                                    }
                                  }
                                });
                              }}
                              className="text-red-600 hover:text-red-800"
                            >
                              <MdDelete size={20} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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
          viewType="entry"
        />
      )}
    </>
  );
};

export default PurchaseEntryList;
