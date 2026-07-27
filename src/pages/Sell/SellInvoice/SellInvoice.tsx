import { useRef, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

/* ---------- Components ---------- */
import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import SellInvoiceData from "../../../components/SellInvoiceComp/SellInvoiceData";
import CustomerData from "../../../components/SellInvoiceComp/CustomerData";
import SellMedicineData from "../../../components/SellInvoiceComp/SellMedicineData";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";
import axiosInstance from '../../../helper/axiosInstance';

/* ---------- Storage ---------- */
import { setCachedWarehouse, invalidateListCache } from "../../../helper/sessionCache";

/* ---------- Alert ---------- */
import Swal from "sweetalert2";

/* ---------- Helper for Timezone-Safe YYYY-MM-DD Date Formatting ---------- */
const formatDateYYYYMMDD = (val: any) => {
  const todayLocal = () => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  };
  if (!val) return todayLocal();
  if (typeof val === "string" && val.length >= 10 && !val.includes("T")) {
    return val.substring(0, 10);
  }
  const d = new Date(val);
  if (isNaN(d.getTime())) return todayLocal();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/* ---------- Interfaces ---------- */
export interface SellPayload {
  sellOrderNumber: string;
  warehouseId: string;
  type: string;
  sellDate: string;
  deliveryDate: string;
  customerInfo: {
    _id?: string;
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    pincode: string;
    gstin?: string;
    drugLicenseNo?: string;
    panNo?: string;
  };
  items: {
    _id?: string;
    batchId?: string;
    name: string;
    category?: string;
    specification?: string;
    packSize: string;
    quantity: number | string;
    mrp: number | string;
    purchasePrice: number | string;
    sellPrice: number | string;
    gstRate?: number | string;
    gstAmount?: number | string;
    totalPrice: number | string;
    isFromSearch?: boolean;
    batchNumber?: string;
    manufacturingDate?: string;
    expiryDate?: string;
    hsn?: string;
    itemCode?: string;
    freeQuantity?: number | string;
  }[];
  subtotal: number;
  taxRate?: number;
  taxAmount?: number;
  discountRate?: number;
  discountAmount?: number;
  finalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentTerms: string;
  status: string;
  scenario: "A" | "B" | "";
}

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

const SellInvoice = () => {
  /* ---------- Router ---------- */
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editMode = searchParams.get("edit") === "true";
  const sellId = searchParams.get("id");

  /* ---------- Refs ---------- */
  const invoiceRef = useRef<{ validate: () => boolean }>(null);
  const customerRef = useRef<{
    validate: () => boolean;
    fillDummyData: () => void;
  }>(null);
  const medicineRef = useRef<{ validate: () => boolean }>(null);

  /* ---------- States ---------- */
  const [payload, setPayload] = useState<SellPayload>({
    sellOrderNumber: "",
    warehouseId: "",
    type: "",
    sellDate: formatDateYYYYMMDD(null),
    deliveryDate: formatDateYYYYMMDD(null),
    customerInfo: {
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      gstin: "",
    },
    items: [],
    subtotal: 0,
    taxRate: 0,
    taxAmount: 0,
    discountRate: 0,
    discountAmount: 0,
    finalAmount: 0,
    paidAmount: 0,
    dueAmount: 0,
    paymentTerms: "",
    status: "",
    scenario: "",
  });
  const [loading, setLoading] = useState(false);
  // Start in loading state if in edit mode so the form never renders before data is fetched
  const [fetchingData, setFetchingData] = useState(editMode && !!sellId);
  // Separate state for initial data to prevent re-render loops
  const [initialPayload, setInitialPayload] = useState<SellPayload | null>(
    null,
  );

  /* ---------- Clear Product Search Cache on Mount ---------- */
  useEffect(() => {
    invalidateListCache("products_search");
  }, []);

  /* ---------- Fetch Sell Data for Edit Mode ---------- */
  useEffect(() => {
    if (editMode && sellId) {
      setFetchingData(true);
      axiosInstance
        .get(`${BACKEND_URL}/sells/${sellId}`)
        .then((res) => {
          const sellData = res.data.data || res.data;
          if (sellData.warehouseId && typeof sellData.warehouseId === "object") {
            setCachedWarehouse(sellData.warehouseId._id, sellData.warehouseId);
          }
          console.log("[SELL EDIT] Raw dates from backend:", {
            invoiceDate: sellData.invoiceDate,
            deliveryDate: sellData.deliveryDate,
            createdAt: sellData.createdAt,
          });
          const data = {
            sellOrderNumber:
              sellData.invoiceNo || sellData.sellOrderNumber || "",
            warehouseId:
              sellData.warehouseId?._id || sellData.warehouseId || "",
            type: sellData.type || "Invoice",
            sellDate: formatDateYYYYMMDD(
              sellData.invoiceDate || sellData.sellDate || sellData.saleDate || sellData.createdAt,
            ),
            deliveryDate: formatDateYYYYMMDD(
              sellData.deliveryDate || sellData.invoiceDate || sellData.createdAt
            ),
            customerInfo: {
              _id: (typeof sellData.customerId === "object" ? sellData.customerId?._id : sellData.customerId) || sellData.customerInfo?._id || "",
              name: sellData.customerInfo?.name || "",
              contactPerson: sellData.customerInfo?.contactPerson || "",
              email: sellData.customerInfo?.email || "",
              phone: sellData.customerInfo?.phone || "",
              address: sellData.customerInfo?.address || "",
              pincode: sellData.customerInfo?.pincode || "",
              gstin: sellData.customerInfo?.gstin || "",
              panNo: sellData.customerInfo?.panNo || "",
              drugLicenseNo: sellData.customerInfo?.dlNo || "",
            },
            items: (sellData.items || []).map((item: any) => ({
              _id: item.productId?._id,
              batchId: item.batchId?._id,
              name: item.productId?.brandName || "",
              category: item.productId?.category || "",
              composition: item.productId?.composition || "",
              packSize: item.productId?.packSize || "",
              quantity: item.quantity,
              mrp: item.mrp,
              purchasePrice: 0,
              sellPrice: item.salePrice,
              gstRate: item.gstPercent,
              gstAmount: item.gstAmount,
              totalPrice: item.totalAmount,
              batchNumber: item.batchId?.batchNo,
              expiryDate: item.batchId?.expiryDate
                ? new Date(item.batchId.expiryDate).toISOString().split("T")[0]
                : "",
              hsn: item.batchId?.hsnCode || item.productId?.hsnCode || "",
              itemCode: item.batchId?.itemCode || "",
              freeQuantity: item.freeQuantity || 0,
            })),
            subtotal: sellData.grossAmount || sellData.subtotal || 0,
            taxRate: sellData.taxRate || 0,
            taxAmount: sellData.totalGST || sellData.taxAmount || 0,
            discountRate: sellData.discountRate || 0,
            discountAmount: sellData.discountAmount || 0,
            finalAmount: sellData.netAmount || sellData.finalAmount || 0,
            paidAmount: sellData.paidAmount || 0,
            dueAmount: sellData.dueAmount || 0,
            paymentTerms: sellData.paymentTerms || "",
            status: sellData.status || "",
            scenario: sellData.scenario || "A",
          };
          setPayload(data);
          setInitialPayload(data);
        })
        .catch((err) => {
          Swal.fire({
            text:
              err?.response?.data?.message || "Error while fetching sell data",
            icon: "error",
          });
          navigate("/sales-history");
        })
        .finally(() => {
          setFetchingData(false);
        });
    }
  }, [editMode, sellId]);

  const lastFetchedSellKeyRef = useRef<string>("");

  const fetchNextSO = async (scenario: string, sellDate: string) => {
    if (!scenario || editMode) return;
    // payload.sellDate is a plain YYYY-MM-DD string — use directly
    const formattedDate = typeof sellDate === "string" && sellDate.length >= 10
      ? sellDate.substring(0, 10)
      : "";
    const currentKey = `${scenario}_${formattedDate}`;
    // Only skip if we already fetched for this exact scenario+date combination
    if (lastFetchedSellKeyRef.current === currentKey) return;

    try {
      const dateParam = formattedDate ? `&date=${formattedDate}` : "";
      const res = await axiosInstance.get(
        `${BACKEND_URL}/sells/next-sell-number?scenario=${scenario}${dateParam}`,
      );
      if (res.data.success) {
        lastFetchedSellKeyRef.current = currentKey;
        setPayload((prev) => ({ ...prev, sellOrderNumber: res.data.data }));
      }
    } catch (err) {
      console.error("Failed to fetch next SO number", err);
    }
  };

  /* ---------- Fetch Next SO Number for Create Mode ---------- */
  useEffect(() => {
    if (!editMode && payload.scenario) {
      fetchNextSO(payload.scenario, payload.sellDate as string);
    }
  }, [editMode, payload.scenario, payload.sellDate]);

  /* ---------- Save Sell Order & Generate Invoice ---------- */
  const handleSave = async () => {
    const isInvoiceValid = invoiceRef.current?.validate();
    const isCustomerValid = customerRef.current?.validate();
    const isMedicineValid = medicineRef.current?.validate();

    if (
      isInvoiceValid &&
      isCustomerValid &&
      isMedicineValid &&
      payload?.items?.length > 0
    ) {
      Swal.fire({
        title: editMode
          ? "Do you want to update the sale?"
          : "Do you want to save the changes?",
        showCancelButton: true,
        confirmButtonText: editMode ? "Update" : "Save",
      }).then(async (result) => {
        if (result.isConfirmed) {
          setLoading(true);

          let finalCustomerId = payload.customerInfo._id;

          // Automatic Customer Creation Logic
          if (!finalCustomerId && payload.customerInfo.name) {
            try {
              // First, double check if customer exists by ID, name, GSTIN, or PAN
              const checkRes = await axiosInstance.get(`${BACKEND_URL}/customers`);
              const allCustomers =
                checkRes.data.data || checkRes.data.customers || [];

              const existing = allCustomers.find(
                (c: any) =>
                  (payload.customerInfo._id && String(c._id) === String(payload.customerInfo._id)) ||
                  (c.name && payload.customerInfo.name && c.name.trim().toLowerCase() === payload.customerInfo.name.trim().toLowerCase()) ||
                  (payload.customerInfo.gstin && c.gstin && c.gstin.trim().toLowerCase() === payload.customerInfo.gstin.trim().toLowerCase()) ||
                  (payload.customerInfo.panNo && c.panNo && c.panNo.trim().toLowerCase() === payload.customerInfo.panNo.trim().toLowerCase())
              );

              if (existing) {
                finalCustomerId = existing._id;
              } else {
                // Prompt to create new customer
                const confirmCreate = await Swal.fire({
                  title: "New Customer Detected",
                  text: `Create new customer '${payload.customerInfo.name}' in master data?`,
                  icon: "question",
                  showCancelButton: true,
                  confirmButtonText: "Yes, Create",
                  cancelButtonText: "No, Continue Without Master",
                });

                if (confirmCreate.isConfirmed) {
                  const createRes = await axiosInstance.post(
                    `${BACKEND_URL}/customers`,
                    {
                      name: payload.customerInfo.name,
                      address: payload.customerInfo.address,
                      pincode: payload.customerInfo.pincode,
                      gstin: payload.customerInfo.gstin,
                      panNo: payload.customerInfo.panNo,
                      drugLicenseNo: payload.customerInfo.drugLicenseNo,
                      contactPersons: [
                        {
                          name: payload.customerInfo.contactPerson,
                          phone: payload.customerInfo.phone,
                          email: payload.customerInfo.email,
                        },
                      ],
                      warehouseId: payload.warehouseId,
                      isActive: true,
                    });
                  if (createRes.data.success) {
                    finalCustomerId = createRes.data.data?._id;
                    Swal.fire(
                      "Success",
                      "Customer created in master data",
                      "success",
                    );
                  }
                }
              }
            } catch (err) {
              console.error("Error in customer auto-creation:", err);
            }
          }

          // Transform payload to match backend structure
          const backendPayload = {
            paymentStatus: "pending",
            paymentMode: "CASH",
            invoiceNo: payload.sellOrderNumber,
            // Convert plain date string to a local-noon ISO to avoid UTC midnight shift
            invoiceDate: (() => {
              const [y, m, d] = (payload.sellDate as string).split("-").map(Number);
              return new Date(y, m - 1, d, 12, 0, 0).toISOString();
            })(),
            warehouseId: payload.warehouseId,
            customerId: finalCustomerId, // Pass the ID if we have it
            deliveryDate: (() => {
              const [y, m, d] = (payload.deliveryDate as string).split("-").map(Number);
              return new Date(y, m - 1, d, 12, 0, 0).toISOString();
            })(),
            customerInfo: {
              name: payload.customerInfo.name,
              contactPerson: payload.customerInfo.contactPerson,
              email: payload.customerInfo.email,
              phone: payload.customerInfo.phone,
              address: payload.customerInfo.address,
              pincode: payload.customerInfo.pincode,
              gstin: payload.customerInfo.gstin,
              dlNo: payload.customerInfo.drugLicenseNo,
              panNo: payload.customerInfo.panNo,
            },
            deliveryInfo: {
              contactPerson: payload.customerInfo.contactPerson,
              email: payload.customerInfo.email,
              phone: payload.customerInfo.phone,
              address: payload.customerInfo.address,
              pincode: payload.customerInfo.pincode,
            },
            paymentTerms: payload.paymentTerms || "",
            items: payload.items.map((item) => ({
              productId: (item as any)._id,
              batchId: (item as any).batchId,
              quantity: Number(item.quantity) || 0,
              salePrice: Number(item.sellPrice) || 0,
              mrp: Number(item.mrp) || 0,
              gstPercent: Number(item.gstRate) || 0,
              gstAmount: Number(item.gstAmount) || 0,
              taxableAmount:
                (Number(item.sellPrice) || 0) * (Number(item.quantity) || 0),
              totalAmount: Number(item.totalPrice) || 0,
              freeQuantity: Number(item.freeQuantity) || 0,
            })),
            grossAmount: payload.items.reduce(
              (acc, curr) =>
                acc +
                (Number(curr.sellPrice) || 0) * (Number(curr.quantity) || 0),
              0,
            ),
            totalGST: payload.items.reduce(
              (acc, curr) => acc + (Number(curr.gstAmount) || 0),
              0,
            ),
            netAmount: payload.finalAmount,
            paidAmount: payload.paidAmount,
            dueAmount: payload.dueAmount,
            status: "CONFIRMED",
            scenario: payload.scenario,
          };

          const apiUrl = editMode
            ? `${BACKEND_URL}/sells/${sellId}`
            : `${BACKEND_URL}/sells`;

          const apiMethod = editMode ? axiosInstance.put.bind(axiosInstance) : axiosInstance.post.bind(axiosInstance);

          apiMethod(apiUrl, backendPayload)
            .then(async (res) => {
              invalidateListCache("products_search");
              invalidateListCache("sell_detail");
              Swal.fire({
                text:
                  res?.data?.message ||
                  (editMode
                    ? "Sale updated successfully"
                    : "Sale created successfully"),
                icon: "success",
              });

              // Navigate back to sales history
              setTimeout(() => {
                // navigate("/sales-history");
                window.location.href = "/sales-history";
              }, 1000);
            })
            .catch((err) => {
              Swal.fire({
                text:
                  err?.response?.data?.message ||
                  `Error while ${editMode ? "updating" : "creating"} sale`,
                icon: "error",
              });
            })
            .finally(() => {
              setLoading(false);
            });
        }
      });
    }
  };

  return (
    <>
      <PageMeta title="Sales Invoice | CBO - MANMED" description="" />
      <PageBreadcrumb pageTitle="Sales Invoice" />

      {fetchingData ? (
        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-20">
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                Loading sale data...
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Heading */}
          <div className="w-full bg-emerald-600 dark:bg-emerald-800 px-4 py-2 rounded-t-xl text-white flex justify-between items-center border-b border-emerald-700/50 shadow-2xs min-h-[52px]">
            <span className="text-base font-bold tracking-tight text-white dark:text-slate-100">
              {editMode ? "Edit Sales Invoice" : "Create Sales Invoice"}
            </span>
          </div>

          {/* Sales Invoice Data Form */}
          <SellInvoiceData
            ref={invoiceRef}
            initialData={
              initialPayload
                ? {
                    sellOrderNumber: initialPayload.sellOrderNumber,
                    warehouseId: initialPayload.warehouseId,
                    sellDate: formatDateYYYYMMDD(initialPayload.sellDate),
                    deliveryDate: formatDateYYYYMMDD(initialPayload.deliveryDate),
                    scenario: initialPayload.scenario,
                  }
                : {
                    sellOrderNumber: payload.sellOrderNumber, // Pass the fetched SO number in Create Mode
                    scenario: payload.scenario,
                  }
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                sellOrderNumber: data.sellOrderNumber,
                warehouseId: data.warehouseId,
                sellDate: data.sellDate || formatDateYYYYMMDD(null),
                deliveryDate: data.deliveryDate || formatDateYYYYMMDD(null),
                scenario: data.scenario,
              }))
            }
            isWarehouseLocked={!!payload.customerInfo._id}
          />

          {/* Customer Data Form */}
          <CustomerData
            ref={customerRef}
            initialData={
              editMode && payload.customerInfo?.name
                ? payload.customerInfo
                : undefined
            }
            onUpdate={(data: any) =>
              setPayload((prev) => {
                const newWarehouseId = data.warehouseId
                  ? typeof data.warehouseId === "object"
                    ? data.warehouseId._id
                    : data.warehouseId
                  : prev.warehouseId;

                return {
                  ...prev,
                  customerInfo: data,
                  warehouseId: newWarehouseId || prev.warehouseId,
                };
              })
            }
            scenario={payload.scenario}
          />

          <hr className="border-slate-200 dark:border-neutral-700 my-1.5 mx-4" />

          {/* Medicine Data Form */}
          <SellMedicineData
            ref={medicineRef}
            loading={loading}
            warehouseId={payload.warehouseId}
            initialItems={payload.items?.length > 0 ? payload.items : undefined}
            initialPaymentTerms={
              payload.paymentTerms ? payload.paymentTerms : undefined
            }
            onUpdate={(data) =>
              setPayload((prev) => ({
                ...prev,
                items: [...data.medicine],
                ...data.checkout,
              }))
            }
            isIntra={isIntraState(payload.customerInfo.pincode ?? "")}
          />

          <div className="flex justify-end m-4 gap-2">
            <button
              onClick={() => (window.location.href = "/sales-history")}
              className="px-4 py-1.5 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {editMode ? "Cancel" : "Back to History"}
            </button>
            <button
              onClick={handleSave}
              disabled={payload.items.length === 0 || loading}
              className={`bg-emerald-600 dark:bg-emerald-700 hover:bg-emerald-700 dark:hover:bg-emerald-800 text-white px-4 py-1.5 text-sm font-semibold rounded-md shadow-2xs transition ${
                payload.items.length === 0 || loading
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer opacity-100"
              }`}
            >
              {loading
                ? editMode
                  ? "Updating Invoice..."
                  : "Saving Invoice..."
                : editMode
                  ? "Update"
                  : "Save"}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SellInvoice;
