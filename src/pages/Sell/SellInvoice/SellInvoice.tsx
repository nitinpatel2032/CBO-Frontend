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

/* ---------- Storage & Cookies ---------- */
import Cookies from "js-cookie";
import { STORAGE_KEYS } from "@/constants";
import { setCachedWarehouse, invalidateListCache } from "../../../helper/sessionCache";

/* ---------- Icons ---------- */
import { FaMicrophone, FaMicrophoneSlash, FaRobot, FaTimes } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";

import Swal from "sweetalert2";
import { updateInvoiceNoFY, normalizeSellInvoiceNo } from "../../../helper/dateUtils";

/* ---------- Helper for Timezone-Safe YYYY-MM-DD Date Formatting ---------- */
const formatDateYYYYMMDD = (val: any) => {
  const todayLocal = () => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  };
  if (!val) return todayLocal();
  if (typeof val === "string") {
    const clean = val.trim().split("T")[0];
    const parts = clean.split(/[-/]/);
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        // YYYY-MM-DD
        return `${parts[0]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
      } else if (parts[2].length === 4) {
        // DD-MM-YYYY -> convert to YYYY-MM-DD
        return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
      }
    }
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

  /* ---------- Synchronous Draft & Active Warehouse Initializer ---------- */
  const getInitialState = (): SellPayload => {
    let draftWh = "";
    let draftScenario: "A" | "B" = "A";
    let draftCustomer = {
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      gstin: "",
    };
    let draftItems: any[] = [];
    let draftSubtotal = 0;
    let draftTax = 0;
    let draftFinal = 0;

    const savedDraft = sessionStorage.getItem("cbo_draft_invoice");
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        sessionStorage.removeItem("cbo_draft_invoice");
        draftScenario = draft.scenario || (draft.customerInfo?.gstin ? "A" : "B") || "A";
        draftCustomer = { ...draftCustomer, ...draft.customerInfo };
        draftItems = Array.isArray(draft.items) ? draft.items : [];
        draftSubtotal = draft.subtotal || 0;
        draftTax = draft.taxAmount || 0;
        draftFinal = draft.finalAmount || 0;
        draftWh = draft.warehouseId || draft.customerInfo?.warehouseId || "";
      } catch (e) {}
    }

    let activeWh = draftWh;
    if (!activeWh) {
      try {
        const rawWh = Cookies.get("cbo_assignedWarehouse") || Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
        if (rawWh) activeWh = JSON.parse(rawWh)._id;
      } catch {}
    }

    return {
      sellOrderNumber: "",
      warehouseId: activeWh,
      type: "Invoice",
      sellDate: formatDateYYYYMMDD(null),
      deliveryDate: formatDateYYYYMMDD(null),
      customerInfo: draftCustomer,
      items: draftItems,
      subtotal: draftSubtotal,
      taxRate: 0,
      taxAmount: draftTax,
      discountRate: 0,
      discountAmount: 0,
      finalAmount: draftFinal,
      paidAmount: 0,
      dueAmount: 0,
      paymentTerms: "",
      status: "completed",
      scenario: draftScenario,
    };
  };

  /* ---------- States ---------- */
  const [payload, setPayload] = useState<SellPayload>(getInitialState);
  const [loading, setLoading] = useState(false);
  // Start in loading state if in edit mode so the form never renders before data is fetched
  const [fetchingData, setFetchingData] = useState(editMode && !!sellId);

  /* ---------- Voice-to-Invoice Copilot States ---------- */
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  /* ---------- Clear Product Search Cache on Mount ---------- */
  useEffect(() => {
    invalidateListCache("products_search");
  }, []);

  /* ---------- Setup Web Speech Recognition for In-Page Voice Copilot ---------- */
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceInput(transcript);
        handleVoiceSubmit(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!recognitionRef.current) {
      Swal.fire({
        text: "Voice recognition is not supported in this browser. Please use Chrome/Edge.",
        icon: "warning",
      });
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        setIsListening(false);
      }
    }
  };

  const handleVoiceSubmit = async (queryText?: string) => {
    const query = (queryText || voiceInput).trim();
    if (!query || voiceLoading) return;

    setVoiceLoading(true);
    try {
      const res = await axiosInstance.post("/assistant/chat", {
        query: query.startsWith("bill") || query.startsWith("create sale") ? query : `Bill ${query}`,
      });

      const draftCard = (res.data?.cards || []).find((c: any) => c.type === "draft_invoice");
      if (draftCard?.data) {
        const draft = draftCard.data;
        let activeWh = "";
        try {
          const rawWh = Cookies.get("cbo_assignedWarehouse") || Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
          if (rawWh) activeWh = JSON.parse(rawWh)._id;
        } catch {}

        const draftScenario = draft.scenario || (draft.customerInfo?.gstin ? "A" : "B");
        const draftWhId = draft.warehouseId || draft.customerInfo?.warehouseId || activeWh;

        setPayload((prev) => ({
          ...prev,
          scenario: draftScenario,
          warehouseId: draftWhId || prev.warehouseId,
          customerInfo: {
            ...prev.customerInfo,
            ...draft.customerInfo,
          },
          items: Array.isArray(draft.items) ? draft.items : prev.items,
          subtotal: draft.subtotal || prev.subtotal,
          taxAmount: draft.taxAmount || prev.taxAmount,
          finalAmount: draft.finalAmount || prev.finalAmount,
        }));

        setVoiceModalOpen(false);
        setVoiceInput("");

        Swal.fire({
          title: "Voice Billing Complete! 🎙️",
          text: `Auto-populated invoice (${draftScenario === "A" ? "With GSTIN" : "Without GSTIN"}) for ${draft.customerInfo?.name || "Customer"} with ${draft.items?.length || 0} in-stock batch items.`,
          icon: "success",
          timer: 2500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          text: res.data?.reply || "Could not parse medicine items from voice. Please try again.",
          icon: "info",
        });
      }
    } catch (err) {
      Swal.fire({
        text: "Failed to connect to AI Assistant. Please try again.",
        icon: "error",
      });
    } finally {
      setVoiceLoading(false);
    }
  };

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

  const fetchSellReqIdRef = useRef<number>(0);
  const userModifiedInvoiceNoRef = useRef<boolean>(false);

  const fetchNextSO = async (scenario: string, sellDate: string) => {
    if (!scenario || editMode) return;

    // 1. Immediately update FY in the UI (0ms latency on frequent date changes)
    setPayload((prev) => {
      const updatedSO = updateInvoiceNoFY(prev.sellOrderNumber, sellDate);
      return updatedSO !== prev.sellOrderNumber ? { ...prev, sellOrderNumber: updatedSO } : prev;
    });

    const formattedDate = typeof sellDate === "string" && sellDate.length >= 10
      ? sellDate.substring(0, 10)
      : (sellDate ? new Date(sellDate).toISOString().split("T")[0] : "");

    const reqId = ++fetchSellReqIdRef.current;

    try {
      const dateParam = formattedDate ? `&date=${formattedDate}` : "";
      const res = await axiosInstance.get(
        `${BACKEND_URL}/sells/next-sell-number?scenario=${scenario}${dateParam}`,
      );
      if (res.data.success && reqId === fetchSellReqIdRef.current) {
        setPayload((prev) => {
          if (userModifiedInvoiceNoRef.current && prev.sellOrderNumber) {
            return { ...prev, sellOrderNumber: updateInvoiceNoFY(prev.sellOrderNumber, sellDate) };
          }
          return { ...prev, sellOrderNumber: res.data.data };
        });
      }
    } catch (err) {
      console.error("Failed to fetch next SO number", err);
    }
  };

  /* ---------- Reset Modified Flag on Scenario Change ---------- */
  useEffect(() => {
    userModifiedInvoiceNoRef.current = false;
  }, [payload.scenario]);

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
            invoiceNo: normalizeSellInvoiceNo(payload.sellOrderNumber),
            // Convert plain date string to a local-noon ISO to avoid UTC midnight shift
            invoiceDate: (() => {
              const clean = (payload.sellDate as string || "").trim().split("T")[0];
              const parts = clean.split(/[-/]/).map(Number);
              let y = parts[0], m = parts[1], d = parts[2];
              if (parts[0] <= 31 && parts[2] >= 1000) {
                // DD-MM-YYYY
                d = parts[0];
                m = parts[1];
                y = parts[2];
              }
              return new Date(y, m - 1, d, 12, 0, 0).toISOString();
            })(),
            warehouseId: payload.warehouseId,
            customerId: finalCustomerId, // Pass the ID if we have it
            deliveryDate: (() => {
              if (!payload.deliveryDate) return null;
              const clean = (payload.deliveryDate as string).trim().split("T")[0];
              const parts = clean.split(/[-/]/).map(Number);
              let y = parts[0], m = parts[1], d = parts[2];
              if (parts[0] <= 31 && parts[2] >= 1000) {
                // DD-MM-YYYY
                d = parts[0];
                m = parts[1];
                y = parts[2];
              }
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

            {/* Voice-to-Invoice Quick Copilot Trigger */}
            <button
              type="button"
              onClick={() => setVoiceModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-xs border border-white/30 hover:scale-105 active:scale-95 shadow-sm"
              title="Speak or type to generate invoice draft"
            >
              <FaMicrophone className="text-amber-300 animate-pulse" />
              <span>Voice-to-Invoice Copilot</span>
            </button>
          </div>

          {/* Sales Invoice Data Form */}
          <SellInvoiceData
            ref={invoiceRef}
            initialData={{
              sellOrderNumber: payload.sellOrderNumber,
              warehouseId: payload.warehouseId,
              sellDate: formatDateYYYYMMDD(payload.sellDate),
              deliveryDate: formatDateYYYYMMDD(payload.deliveryDate),
              scenario: payload.scenario,
            }}
            currentSaleId={editMode ? (sellId as string) : undefined}
            onUserModifiedInvoiceNo={() => {
              userModifiedInvoiceNoRef.current = true;
            }}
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
              payload.customerInfo?.name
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

      {/* Voice-to-Invoice Copilot Modal */}
      {voiceModalOpen && (
        <div className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-white/10 rounded-xl">
                  <FaRobot size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm flex items-center gap-1.5">
                    Voice-to-Invoice Copilot <HiSparkles className="text-amber-300" />
                  </h3>
                  <p className="text-[11px] text-blue-100 font-medium">
                    Speak customer name, medicine items & quantities
                  </p>
                </div>
              </div>
              <button
                onClick={() => setVoiceModalOpen(false)}
                className="p-1.5 text-blue-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800/60 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="font-bold text-blue-700 dark:text-cyan-300 block mb-1">
                  🎙️ Example Voice Commands:
                </span>
                <p className="italic">
                  • "Bill 50 strips of THOREXO to Patel Medical Store"
                </p>
                <p className="italic">
                  • "Draft invoice for Apollo Pharmacy 20 Dolo, 10 Paracetamol"
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleVoiceRecording}
                    className={`p-3 rounded-xl font-bold flex items-center justify-center transition-all cursor-pointer shadow-md ${
                      isListening
                        ? "bg-rose-500 text-white animate-pulse"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                    title={isListening ? "Listening... Click to stop" : "Start speaking"}
                  >
                    {isListening ? <FaMicrophoneSlash size={18} /> : <FaMicrophone size={18} />}
                  </button>

                  <input
                    type="text"
                    value={voiceInput}
                    onChange={(e) => setVoiceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleVoiceSubmit();
                      }
                    }}
                    placeholder={
                      isListening
                        ? "Listening... Speak customer & items now"
                        : "Or type: 'Bill 50 Thorexo to Patel Medical'..."
                    }
                    className="flex-1 px-4 py-2.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    disabled={voiceLoading}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setVoiceModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                  disabled={voiceLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleVoiceSubmit()}
                  disabled={!voiceInput.trim() || voiceLoading}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {voiceLoading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Generating FEFO Draft...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate & Apply</span>
                      <HiSparkles size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SellInvoice;
