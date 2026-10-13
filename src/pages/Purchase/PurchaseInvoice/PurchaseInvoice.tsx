import { useRef, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

/* ---------- Components ---------- */
import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import PurchaseInvoiceData from "../../../components/PurchaseInvoiceComp/PurchaseInvoiceData";
import SupplierData from "../../../components/PurchaseInvoiceComp/SupplierData";
import DeliveryData from "../../../components/PurchaseInvoiceComp/DeliveryData";
import PurchaseMedicineData from "../../../components/PurchaseInvoiceComp/PurchaseMedicineData";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";
import axiosInstance from '../../../helper/axiosInstance';

/* ---------- Storage ---------- */

/* ---------- Alert ---------- */
import Swal from "sweetalert2";
import { invalidateListCache } from "../../../helper/sessionCache";
import {
  formatExpiryInMonths,
  formatExpiryInMMYY,
  updatePoNoFY,
  updateEntryNoFY,
  normalizePurchasePoNo,
  normalizePurchaseEntryNo,
} from "../../../helper/dateUtils";

/* ---------- Interfaces ---------- */
import { PurchasePayload } from "../../../types/purchase";

/* ---------- PDF ---------- */
// import { pdf } from "@react-pdf/renderer";
// import InvoicePDF from "./InvoicePDF";
// import { FiDownload } from "react-icons/fi";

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

const isIntraState = (supplierPincode: string) => {
  if (!supplierPincode) return false;
  const prefix = String(supplierPincode).trim().substring(0, 2);
  return UP_PINCODE_PREFIXES.includes(prefix);
};

const PurchaseInvoice = () => {
  /* ---------- Router ---------- */
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editMode = searchParams.get("edit") === "true";
  const entryMode = searchParams.get("entry") === "true";
  const editEntryMode = searchParams.get("editEntry") === "true"; // New Flag for updating existing entry
  const purchaseId = searchParams.get("id");

  /* ---------- Refs ---------- */
  const invoiceRef = useRef<{ validate: () => boolean }>(null);
  const supplierRef = useRef<{
    validate: () => boolean;
    fillDummyData: () => void;
  }>(null);
  const deliveryRef = useRef<{
    validate: () => boolean;
    fillDummyData: () => void;
  }>(null);
  const medicineRef = useRef<{ validate: () => boolean }>(null);

  /* ---------- States ---------- */
  const [payload, setPayload] = useState<PurchasePayload>({
    purchaseOrderNumber: "",
    purchaseEntryNo: "",
    paymentTerms: "",
    type: "",
    purchaseDate: new Date(),
    entryDate: new Date().toISOString().split("T")[0],
    deliveryDate: "",
    supplierInfo: {
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      dlNo: "",
      gstin: "",
      cin: "",
    },
    deliveryInfo: {
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      dlNo1: "",
      dlNo2: "",
      gstin: "",
      cin: "",
    },
    items: [],
    subtotal: 0,
    finalAmount: 0,
    grossAmount: 0,
    totalGST: 0,
    netAmount: 0,
    cylinderCharges: { hsnCode: "", gstRate: 0, rate: 0, gstAmount: 0, totalAmount: 0 },
    paidAmount: 0,
    dueAmount: 0,
    status: "",
  });
  const [loading, setLoading] = useState(false);
  const isUserModifiedPONoRef = useRef(false);
  const isUserModifiedEntryNoRef = useRef(false);
  // NEW: Store initial loaded items separately to avoid loop
  const [loadedItems, setLoadedItems] = useState<any[]>([]);
  const [fetchingData, setFetchingData] = useState(false);
  // const [isDownloading, setIsDownloading] = useState(false);

  /* ---------- Fetch Purchase Data for Edit/Entry Mode ---------- */
  useEffect(() => {
    if ((editMode || entryMode) && purchaseId) {
      setFetchingData(true);
      const entryId = searchParams.get("entryId");
      const url = `${BACKEND_URL}/purchases/${purchaseId}${entryId ? `?entryId=${entryId}` : ""}`;

      axiosInstance
        .get(url)
        .then((res: any) => {
          const purchaseData = res.data.data;
          const supplier = purchaseData.supplierId;
          const warehouse = purchaseData.warehouseId;

          // Helper to safely format date to YYYY-MM-DD (for input type="date")
          const safeDateString = (dateVal: any) => {
            if (!dateVal) return "";
            try {
              const d = new Date(dateVal);
              if (isNaN(d.getTime())) return ""; // Invalid Date
              return d.toISOString().split("T")[0];
            } catch (e) {
              return "";
            }
          };

          // Helper to format date to MM/YY (for text inputs)
          const formatToMMYYYY = (dateVal: any) => {
            if (!dateVal) return "";
            if (typeof dateVal === "string") {
              const trimmed = dateVal.trim();
              if (trimmed.toLowerCase().includes("month")) return trimmed;
              if (/^\d{2}\/\d{2}$/.test(trimmed)) return trimmed;
              if (/^\d{2}\/\d{4}$/.test(trimmed)) {
                const [m, y] = trimmed.split("/");
                return `${m}/${y.slice(-2)}`;
              }
              if (/^\d{4}-\d{2}$/.test(trimmed)) {
                const [y, m] = trimmed.split("-");
                return `${m}/${y.slice(-2)}`;
              }
            }

            try {
              const d = new Date(dateVal);
              if (isNaN(d.getTime())) return "";
              const month = (d.getMonth() + 1).toString().padStart(2, "0");
              const year = d.getFullYear().toString().slice(-2);
              return `${month}/${year}`;
            } catch (e) {
              return "";
            }
          };

          const rawEntryDate = purchaseData.isEditingEntry
            ? purchaseData.entryDate || purchaseData.createdAt
            : new Date();

          isUserModifiedPONoRef.current = true;
          if (purchaseData.isEditingEntry || editEntryMode) {
            isUserModifiedEntryNoRef.current = true;
          }

          setPayload({
            purchaseOrderNumber: purchaseData.invoiceNo || "",
            purchaseEntryNo: purchaseData.purchaseEntryNo || "",
            paymentTerms: purchaseData.paymentTerms || "",
            type: "purchase",
            purchaseDate: purchaseData.invoiceDate
              ? new Date(purchaseData.invoiceDate)
              : new Date(),
            entryDate: safeDateString(rawEntryDate) || new Date().toISOString().split("T")[0],
            deliveryDate: purchaseData.deliveryDate
              ? safeDateString(purchaseData.deliveryDate)
              : (purchaseData.items?.[0]?.deliveryDate ? safeDateString(purchaseData.items[0].deliveryDate) : ""),
            supplierId: supplier?._id || "",
            warehouseId: warehouse?._id || "",
            supplierInfo: {
              _id: supplier?._id || purchaseData.supplierId?._id,
              name: purchaseData.supplierInfo?.name || supplier?.name || "",
              contactPerson: purchaseData.supplierInfo?.contactPerson || "",
              email: purchaseData.supplierInfo?.email || "",
              phone: purchaseData.supplierInfo?.phone || "",
              address: purchaseData.supplierInfo?.address || "",
              pincode: purchaseData.supplierInfo?.pincode || "",
              gstin: purchaseData.supplierInfo?.gstin || "",
              dlNo: purchaseData.supplierInfo?.dlNo || "",
              cin: purchaseData.supplierInfo?.cin || "",
            },
            deliveryInfo: {
              _id: warehouse?._id || purchaseData.warehouseId?._id || "",
              name: purchaseData.deliveryInfo?.name || warehouse?.name || "",
              address: purchaseData.deliveryInfo?.address || "",
              pincode: purchaseData.deliveryInfo?.pincode || "",
              contactPerson: purchaseData.deliveryInfo?.contactPerson || "",
              email: purchaseData.deliveryInfo?.email || "",
              phone: purchaseData.deliveryInfo?.phone || "",
              gstin: purchaseData.deliveryInfo?.gstin || "",
              dlNo1: purchaseData.deliveryInfo?.dlNo1 || "",
              dlNo2: purchaseData.deliveryInfo?.dlNo2 || "",
              cin: purchaseData.deliveryInfo?.cin || "",
            },
            items: [],
            subtotal: purchaseData.grossAmount || 0, // Backend gross = subtotal
            finalAmount: purchaseData.netAmount || 0,
            grossAmount: purchaseData.grossAmount || 0,
            totalGST: purchaseData.totalGST || 0,
            netAmount: purchaseData.netAmount || 0,
            cylinderCharges: purchaseData.isEditingEntry
              ? purchaseData.cylinderCharges || { hsnCode: "", gstRate: 0, rate: 0, gstAmount: 0, totalAmount: 0 }
              : { hsnCode: "", gstRate: 0, rate: 0, gstAmount: 0, totalAmount: 0 },
            paidAmount: purchaseData.paidAmount || 0,
            dueAmount: purchaseData.dueAmount || 0,
            status: purchaseData.status || "",
          });

          // Set loaded items separately & sync to payload items
          const mappedItems = (purchaseData.items || []).map((item: any) => {
            const finalExpiry = (entryMode || editEntryMode || purchaseData.isEditingEntry)
              ? formatExpiryInMMYY(item.expiryDate, item.manufacturingDate)
              : formatExpiryInMonths(item.expiryDate, item.manufacturingDate);

            return {
              productId: item.productId?._id || item.productId,
              name: item.productId?.brandName || item.name || "Unknown Product",
              composition: item.productId?.composition || item.composition || "",
              specification: item.specification || item.productId?.specification || "",
              category: item.productId?.category || item.category,
              hsnCode: item.hsnCode || item.productId?.hsnCode || "",
              packSize: item.packSize || item.productId?.packSize,
              batchNumber: item.batchNo,
              expiryDate: finalExpiry,
              deliveryDate: safeDateString(item.deliveryDate),
              itemCode: item.itemCode || "",
              manufacturingDate: formatToMMYYYY(item.manufacturingDate),
              quantity: purchaseData.isEditingEntry
                ? item.quantity
                : entryMode
                  ? item.remainingQuantity !== undefined
                    ? item.remainingQuantity
                    : item.quantity - (item.receivedQuantity || 0)
                  : item.quantity,
              caseLot: item.caseLot,
              orderedQuantity: item.orderedQuantity || item.quantity,
              receivedQuantity: item.receivedQuantity || 0,
              purchasePrice: item.purchasePrice,
              mrp: item.mrp,
              gstRate: item.gstPercent,
              gstAmount: item.quantity ? item.gstAmount / item.quantity : 0,
              totalPrice: item.quantity ? item.totalAmount / item.quantity : 0,
              isFromSearch: true,
            };
          });

          setLoadedItems(mappedItems);
          setPayload((prev) => ({ ...prev, items: mappedItems }));
        })
        .catch((err: any) => {
          console.error("Error fetching purchase data:", err); // Log full error
          Swal.fire({
            text:
              err?.response?.data?.message ||
              "Error while fetching purchase data (check console)",
            icon: "error",
          });
          // navigate("/purchase-history"); // Commented out to allow debugging
        })
        .finally(() => {
          setFetchingData(false);
        });
    }
  }, [editMode, entryMode, purchaseId]);

  /* ---------- Handle PDF Download ---------- */
  // const handleDownload = async () => {
  //   try {
  //     setIsDownloading(true);

  //     let finalItems = payload.items;
  //     // Fallback to loadedItems in Edit mode if payload.items is empty (e.g. initial load race condition)
  //     if (finalItems.length === 0 && editMode && loadedItems.length > 0) {
  //       finalItems = loadedItems;
  //     }

  //     if (finalItems.length === 0) {
  //       Swal.fire("Error", "No items to generate PDF", "warning");
  //       setIsDownloading(false);
  //       return;
  //     }

  //     const formatPDFDate = (dateStr?: string) => {
  //       if (!dateStr) return "";
  //       const date = new Date(dateStr);
  //       if (isNaN(date.getTime())) return dateStr;
  //       return date
  //         .toLocaleDateString("en-GB", {
  //           day: "2-digit",
  //           month: "2-digit",
  //           year: "numeric",
  //         })
  //         .replace(/\//g, "-");
  //     };

  //     // Prepare data for PDF (Map composition to category as per PDF template)
  //     const pdfData: PurchasePayload = {
  //       ...payload,
  //       items: finalItems.map((item) => ({
  //         ...item,
  //         realCategory: item.category || "",
  //         category: item.composition || item.category || "",
  //         composition: item.composition || "",
  //         packSize: item.packSize || "",
  //         expiryDate: formatPDFDate(item.expiryDate),
  //         deliveryDate: formatPDFDate(item.deliveryDate),
  //         // Ensure calculated fields are present if missing
  //         gstAmount:
  //           item.gstAmount !== undefined
  //             ? item.gstAmount
  //             : (Number(item.purchasePrice) * Number(item.gstRate || 0)) / 100,
  //         totalPrice:
  //           item.totalPrice !== undefined
  //             ? item.totalPrice
  //             : Number(item.purchasePrice) +
  //               (Number(item.purchasePrice) * Number(item.gstRate || 0)) / 100,
  //       })),
  //     };

  //     const blob = await pdf(<InvoicePDF data={pdfData} />).toBlob();
  //     const url = URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = `Invoice_${payload.purchaseOrderNumber || "Draft"}.pdf`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //   } catch (error) {
  //     console.error(error);
  //     Swal.fire("Error", "Failed to generate PDF", "error");
  //   } finally {
  //     setIsDownloading(false);
  //   }
  // };

  const fetchPoReqIdRef = useRef<number>(0);
  const fetchEntryReqIdRef = useRef<number>(0);

  /* ---------- Fetch Next PO Number for Create Mode ---------- */
  useEffect(() => {
    if (!editMode && !entryMode && !editEntryMode) {
      // 1. Instantly update FY in purchaseOrderNumber on UI
      setPayload((prev) => {
        const updatedPo = updatePoNoFY(prev.purchaseOrderNumber, payload.purchaseDate);
        return updatedPo !== prev.purchaseOrderNumber ? { ...prev, purchaseOrderNumber: updatedPo } : prev;
      });

      const formattedDate = payload.purchaseDate
        ? new Date(payload.purchaseDate).toISOString().split("T")[0]
        : "";

      const reqId = ++fetchPoReqIdRef.current;

      const fetchNextPO = async () => {
        try {
          const dateParam = formattedDate ? `?date=${formattedDate}` : "";
          const res = await axiosInstance.get(
            `${BACKEND_URL}/purchases/next-po-number${dateParam}`,
          );
          if (res.data.success && reqId === fetchPoReqIdRef.current) {
            setPayload((prev) => {
              if (isUserModifiedPONoRef.current && prev.purchaseOrderNumber) {
                return { ...prev, purchaseOrderNumber: updatePoNoFY(prev.purchaseOrderNumber, payload.purchaseDate) };
              }
              return {
                ...prev,
                purchaseOrderNumber: res.data.data,
              };
            });
          }
        } catch (err) {
          console.error("Failed to fetch next PO number", err);
        }
      };
      fetchNextPO();
    }
  }, [editMode, entryMode, editEntryMode, payload.purchaseDate]);

  /* ---------- Fetch Next Purchase Entry Number for New Entry Mode ---------- */
  useEffect(() => {
    if (entryMode && !editEntryMode) {
      const activeDate = payload.entryDate || payload.purchaseDate;
      // 1. Instantly update FY in purchaseEntryNo on UI
      setPayload((prev) => {
        const updatedEntry = updateEntryNoFY(prev.purchaseEntryNo || "", activeDate);
        return updatedEntry !== prev.purchaseEntryNo ? { ...prev, purchaseEntryNo: updatedEntry } : prev;
      });

      const formattedDate = activeDate
        ? new Date(activeDate).toISOString().split("T")[0]
        : "";

      const reqId = ++fetchEntryReqIdRef.current;

      const fetchNextEntry = async () => {
        try {
          const dateParam = formattedDate ? `?date=${formattedDate}` : "";
          const res = await axiosInstance.get(
            `${BACKEND_URL}/purchases/next-entry-number${dateParam}`,
          );
          if (res.data.success && reqId === fetchEntryReqIdRef.current) {
            setPayload((prev) => {
              if (isUserModifiedEntryNoRef.current && prev.purchaseEntryNo) {
                return { ...prev, purchaseEntryNo: updateEntryNoFY(prev.purchaseEntryNo, activeDate) };
              }
              return { ...prev, purchaseEntryNo: res.data.data };
            });
          }
        } catch (err) {
          console.error("Failed to fetch next entry number", err);
        }
      };

      fetchNextEntry();
    }
  }, [entryMode, editEntryMode, payload.entryDate, payload.purchaseDate]);

  /* ---------- Save Purchase Order & Generate Invoice ---------- */
  const handleSave = async () => {
    const isInvoiceValid = invoiceRef.current?.validate();
    const isSupplierValid = supplierRef.current?.validate();
    const isDeliveryValid = deliveryRef.current?.validate();
    const isMedicineValid = medicineRef.current?.validate();

    // Check validation and show specific error messages
    if (!isInvoiceValid) {
      Swal.fire(
        "Validation Error",
        "Please fill all required invoice details",
        "error",
      );
      return;
    }

    if (!isSupplierValid) {
      Swal.fire(
        "Validation Error",
        "Please fill all required supplier details",
        "error",
      );
      return;
    }

    if (!isDeliveryValid) {
      Swal.fire(
        "Validation Error",
        "Please fill all required delivery details",
        "error",
      );
      return;
    }

    if (!payload?.items || payload.items.length === 0) {
      Swal.fire("Validation Error", "Please add at least one product", "error");
      return;
    }

    if (!isMedicineValid) {
      Swal.fire(
        "Validation Error",
        "Please fill all required product details",
        "error",
      );
      return;
    }

    // All validations passed, proceed with save
    // NEW: Validate Supplier and Warehouse IDs
    let finalSupplierId = payload.supplierId;

    // NEW: Create Supplier if ID is missing but details exist
    if (!finalSupplierId && payload.supplierInfo?.name) {
      const result = await Swal.fire({
        title: "New Supplier Detected",
        text: `Create new supplier '${payload.supplierInfo.name}' with these details?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, Save & Continue",
        cancelButtonText: "No, Review",
      });

      if (!result.isConfirmed) return;

      try {
        setLoading(true);
        const supRes = await axiosInstance.post(
          `${BACKEND_URL}/suppliers`,
          {
            name: payload.supplierInfo.name,
            gstin: payload.supplierInfo.gstin,
            cin: payload.supplierInfo.cin,
            drugLicenseNo: payload.supplierInfo.dlNo,
            address: payload.supplierInfo.address,
            pincode: payload.supplierInfo.pincode,
            contactPersons: [
              {
                name: payload.supplierInfo.contactPerson,
                email: payload.supplierInfo.email,
                phone: payload.supplierInfo.phone,
              },
            ],
            isActive: true,
          },
          {
            
          },
        );
        finalSupplierId = supRes.data.data?._id;
        Swal.fire("Success", "Supplier created successfully", "success");
      } catch (err: any) {
        setLoading(false);
        const msg =
          err?.response?.data?.message ||
          err.message ||
          "Failed to create supplier";
        Swal.fire("Error", `Could not create supplier: ${msg}`, "error");
        return;
      }
    } else if (!finalSupplierId) {
      Swal.fire("Error", "Please enter supplier details", "error");
      return;
    }

    if (!payload.warehouseId) {
      Swal.fire("Error", "Please select a delivery warehouse", "error");
      return;
    }

    // NEW: Handle New Products (Manual Entry)
    const newItems = payload.items.filter((i) => !i.productId);

    if (newItems.length > 0) {
      const result = await Swal.fire({
        title: "New Products Detected",
        html: `The following products are new and will be added to Master:<br/>
              <ul style="text-align: left; list-style: disc; padding-left: 20px;">
                ${newItems.map((i) => `<li><b>${i.name}</b> (${i.packSize})</li>`).join("")}
              </ul>`,
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "Yes, Create & Save",
        cancelButtonText: "No, Review",
      });

      if (!result.isConfirmed) return;

      try {
        setLoading(true);
        // Create products sequentially to handle potential errors per item
        for (const item of newItems) {
          const productPayload = {
            brandName: item.name,
            category: item.category || "Tablet",
            packSize: item.packSize,
            gstPercent: item.gstRate || 0,
            composition: item.composition,
            specification: item.specification || "",
          };

          // Basic validation before API call to avoid 400
          if (!productPayload.category) productPayload.category = "Tablet";

          const res = await axiosInstance.post(
            `${BACKEND_URL}/products`,
            productPayload,
            {
              
            },
          );

          if (res.data.success) {
            // Update the item in the local payload with the new ID
            item.productId = res.data.data._id;
          }
        }
        Swal.fire(
          "Success",
          "New products have been added to the master",
          "success",
        );
      } catch (err: any) {
        setLoading(false);
        console.error("Failed to create product", err);
        const msg =
          err?.response?.data?.message ||
          err.message ||
          "Failed to create new products";
        Swal.fire("Error", `Could not create product: ${msg}`, "error");
        return;
      }
    }

    Swal.fire({
      title: entryMode
        ? editEntryMode
          ? "Update Entry Details?"
          : "Create Purchase Entry?"
        : editMode
          ? "Update Purchase?"
          : "Save Purchase?",
      showCancelButton: true,
      confirmButtonText: entryMode
        ? editEntryMode
          ? "Update Entry"
          : "Create Entry"
        : editMode
          ? "Update"
          : "Save",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true);

        try {
          if (entryMode) {
            // Entry Mode: Create or Update Purchase Entry
            const entryPayload = {
              purchaseEntryNo: normalizePurchaseEntryNo(payload.purchaseEntryNo || ""),
              entryDate: payload.entryDate || payload.purchaseDate || new Date(),
              // Header Info (Sync back to PO if needed)
              invoiceNo: normalizePurchasePoNo(payload.purchaseOrderNumber || ""),
              invoiceDate: payload.purchaseDate,
              deliveryDate: payload.deliveryDate || null,
              supplierId: finalSupplierId,
              paymentTerms: payload.paymentTerms,
              deliveryInfo: payload.deliveryInfo,
              cylinderCharges: payload.cylinderCharges,
              supplierInfo: payload.supplierInfo,
              warehouseId: payload.warehouseId,
              items: payload.items
                .filter((item) => Number(item.quantity) > 0)
                .map((item) => ({
                  productId: item.productId,
                  // Batch info
                  batchNo: item.batchNumber,
                  expiryDate: item.expiryDate,
                  deliveryDate: payload.deliveryDate || item.deliveryDate || null,
                  quantity: Number(item.quantity),
                  caseLot: Number(item.caseLot) || 1,
                  hsnCode: item.hsnCode,
                  itemCode: item.itemCode,
                  manufacturingDate: item.manufacturingDate,
                })),
            };

            if (editEntryMode) {
              // Update Existing Entry (PUT)
              await axiosInstance.put(
                `${BACKEND_URL}/purchases/${purchaseId}/entry`,
                entryPayload);
              Swal.fire(
                "Success",
                "Purchase Entry updated successfully!",
                "success",
              );
            } else {
              // Create New Entry (POST)
              await axiosInstance.post(
                `${BACKEND_URL}/purchases/${purchaseId}/entry`,
                entryPayload);
              Swal.fire(
                "Success",
                "Purchase Entry created successfully!",
                "success",
              );
            }
            invalidateListCache("pending_pos");
            invalidateListCache("purchase_detail_");
            setTimeout(() => navigate("/purchase-entry"), 1000);
          } else {
            // Create or Edit Purchase Order (Without Batch Details)
            const apiPayload = {
              supplierId: finalSupplierId,
              warehouseId: payload.warehouseId || "64e83a9c7d8e4b2d18f5a123", // Fallback Default
              invoiceNo: normalizePurchasePoNo(payload.purchaseOrderNumber || ""),
              invoiceDate: payload.purchaseDate,
              deliveryDate: payload.deliveryDate || null,
              paymentTerms: payload.paymentTerms,
              items: payload.items.map((item) => ({
                productId: item.productId,
                packSize: item.packSize,
                quantity: Number(item.quantity),
                caseLot: Number(item.caseLot),
                mrp: Number(item.mrp),
                purchasePrice: Number(item.purchasePrice),
                gstPercent: Number(item.gstRate || 0),
                gstAmount: Number(item.gstAmount || 0),
                totalAmount: Number(
                  Number(item.totalPrice) * Number(item.quantity),
                ),
                deliveryDate: payload.deliveryDate || item.deliveryDate || null,
                expiryDate: item.expiryDate ? formatExpiryInMonths(item.expiryDate) : "",
              })),
              grossAmount: payload.grossAmount,
              totalGST: payload.totalGST,
              netAmount: payload.finalAmount,
              paidAmount: payload.paidAmount,
              dueAmount: payload.dueAmount,
              deliveryInfo: payload.deliveryInfo,
            };

            if (editMode && purchaseId) {
              await axiosInstance.put(
                `${BACKEND_URL}/purchases/${purchaseId}`,
                apiPayload);
              Swal.fire("Success", "Purchase updated successfully!", "success");
            } else {
              await axiosInstance.post(`${BACKEND_URL}/purchases`, apiPayload);
              Swal.fire("Success", "Purchase created successfully!", "success");
            }
            invalidateListCache("pending_pos");
            setTimeout(() => navigate("/purchase-history"), 1000);
          }
        } catch (error: any) {
          console.error(error);
          const errorMsg =
            error?.response?.data?.message ||
            error?.message ||
            "An error occurred";
          Swal.fire("Error", errorMsg, "error");
        } finally {
          setLoading(false);
        }
      }
    });
  };

  return (
    <>
      <PageMeta title="Purchase Invoice | CBO - MANMED" description="" />
      <PageBreadcrumb pageTitle="Purchase Invoice" />

      {fetchingData ? (
        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-20">
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                Loading purchase data...
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Heading */}
          <div className="w-full bg-brand-600 dark:bg-slate-800/95 px-4 py-2 rounded-t-xl text-white flex justify-between items-center border-b border-brand-700/50 dark:border-slate-700/80 shadow-2xs min-h-[52px]">
            <span className="text-base font-bold tracking-tight text-white dark:text-slate-100">
              {entryMode
                ? editEntryMode
                  ? "Edit Purchase Entry"
                  : "Create Purchase Entry"
                : editMode
                  ? "Edit Purchase Invoice"
                  : "Create Purchase Invoice"}
            </span>

            <div className="flex items-center gap-3">
              {(payload.purchaseEntryNo || entryMode) && (
                <span className="text-sm font-semibold flex items-center gap-1.5 bg-green-600 dark:bg-green-700 text-white px-2.5 py-1 rounded-md shadow-sm">
                  Entry #: {payload.purchaseEntryNo || "Loading..."}
                </span>
              )}
            </div>
          </div>

          {/* Purchase Invoice Data Form */}
          <PurchaseInvoiceData
            ref={invoiceRef}
            editMode={editMode}
            entryMode={entryMode}
            editEntryMode={editEntryMode}
            currentPurchaseId={purchaseId || undefined}
            currentEntryId={searchParams.get("entryId") || undefined}
            onUserModifiedPONo={() => {
              isUserModifiedPONoRef.current = true;
            }}
            onUserModifiedEntryNo={() => {
              isUserModifiedEntryNoRef.current = true;
            }}
            initialData={
              !fetchingData
                ? {
                    purchaseOrderNumber: payload.purchaseOrderNumber || "",
                    purchaseEntryNo: payload.purchaseEntryNo || "",
                    type: payload.type,
                    purchaseDate: payload.purchaseDate
                      ? typeof payload.purchaseDate === "string"
                        ? payload.purchaseDate
                        : new Date(payload.purchaseDate).toISOString().split("T")[0]
                      : new Date().toISOString().split("T")[0],
                    entryDate: payload.entryDate
                      ? typeof payload.entryDate === "string"
                        ? payload.entryDate
                        : new Date(payload.entryDate).toISOString().split("T")[0]
                      : new Date().toISOString().split("T")[0],
                    deliveryDate: payload.deliveryDate
                      ? typeof payload.deliveryDate === "string"
                        ? payload.deliveryDate
                        : new Date(payload.deliveryDate).toISOString().split("T")[0]
                      : "",
                  }
                : undefined
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                ...data,
                purchaseOrderNumber: data.purchaseOrderNumber !== undefined ? data.purchaseOrderNumber : prev.purchaseOrderNumber,
                purchaseEntryNo: data.purchaseEntryNo !== undefined ? data.purchaseEntryNo : prev.purchaseEntryNo,
                purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : prev.purchaseDate,
                entryDate: data.entryDate || prev.entryDate,
                deliveryDate: data.deliveryDate || "",
                type: (data.type || "purchase").toLowerCase(),
                items: prev.items.map((item) => ({
                  ...item,
                  deliveryDate: data.deliveryDate || item.deliveryDate,
                })),
              }))
            }
          />

          {/* Supplier Data Form */}
          <SupplierData
            ref={supplierRef}
            entryMode={entryMode}
            editEntryMode={editEntryMode}
            initialData={
              (editMode || entryMode) && payload.supplierInfo?.name
                ? payload.supplierInfo
                : undefined
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                supplierInfo: data,
                supplierId: data._id, // Capture Supplier ID
              }))
            }
          />

          <hr className="border-slate-200 dark:border-neutral-700 my-1.5 mx-4" />

          {/* Delivery Data Form */}
          <DeliveryData
            ref={deliveryRef}
            entryMode={entryMode}
            editEntryMode={editEntryMode}
            initialData={
              (editMode || entryMode) && payload.deliveryInfo?.name
                ? payload.deliveryInfo
                : undefined
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                deliveryInfo: data,
                warehouseId: data._id, // Capture Warehouse ID
              }))
            }
          />

          <hr className="border-slate-200 dark:border-neutral-700 my-1.5 mx-4" />

          {/* Medicine Data Form */}
          <PurchaseMedicineData
            ref={medicineRef}
            loading={loading}
            entryMode={entryMode}
            editEntryMode={editEntryMode}
            purchaseStatus={payload.status}
            initialItems={loadedItems.length > 0 ? loadedItems : undefined}
            initialCylinderCharges={entryMode ? payload.cylinderCharges : undefined}
            paymentTerms={payload.paymentTerms}
            onPaymentTermsChange={(value) =>
              setPayload((prev) => ({ ...prev, paymentTerms: value }))
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                items: [...data.medicine],
                grossAmount: data.checkout.grossAmount,
                totalGST: data.checkout.totalGST,
                netAmount: data.checkout.netAmount,
                finalAmount: data.checkout.netAmount, // Sync finals
                paidAmount: data.checkout.paidAmount,
                dueAmount: data.checkout.dueAmount,
                cylinderCharges: entryMode ? data.checkout.cylinderCharges : undefined,
              }))
            }
            isIntra={isIntraState(payload.supplierInfo.pincode ?? "")}
          />

          <div className="flex justify-end m-4 gap-2">
            <button
              onClick={() => navigate("/purchase-history")}
              className="px-4 py-1.5 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {editMode || entryMode ? "Cancel" : "Back to History"}
            </button>
            <div className="flex gap-2">
              {/* {(editMode || entryMode) && !entryMode ? <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
              >
                {isDownloading ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                ) : (
                  <FiDownload size={16} />
                )}
                PDF
              </button> : null} */}

              <button
                onClick={handleSave}
                disabled={(payload.items.length === 0 && loadedItems.length === 0) || loading}
                className={`bg-brand-600 dark:bg-brand-700 hover:bg-brand-700 dark:hover:bg-brand-800 text-white px-4 py-1.5 text-sm font-semibold rounded-md shadow-2xs transition ${
                  (payload.items.length === 0 && loadedItems.length === 0) || loading
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer opacity-100"
                }`}
              >
                {loading
                  ? entryMode
                    ? editEntryMode
                      ? "Updating Entry..."
                      : "Creating Entry..."
                    : editMode
                      ? "Updating Invoice..."
                      : "Saving Invoice..."
                  : entryMode
                    ? editEntryMode
                      ? "Update Entry"
                      : "Create Entry"
                    : editMode
                      ? "Update"
                      : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PurchaseInvoice;
