import { STORAGE_KEYS } from "@/constants";
import React, {
    useRef,
    useState,
    useImperativeHandle,
    useEffect,
    useMemo,
} from "react";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";

/* ---------- Server ---------- */
import axiosInstance from '../../helper/axiosInstance';
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedWarehouse, setCachedWarehouse } from "../../helper/sessionCache";

import Cookies from "js-cookie";
import { normalizeSellInvoiceNo, updateInvoiceNoFY } from "../../helper/dateUtils";

/* ---------- Icons ---------- */
import { RiNumbersFill, RiCheckLine, RiErrorWarningLine, RiLoader4Line } from "react-icons/ri";
import { MdCalendarToday } from "react-icons/md";

/* ---------- Helper for Timezone-Safe YYYY-MM-DD Date Formatting ---------- */
const formatDateYYYYMMDD = (val: any): string => {
    const todayLocal = () => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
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

interface Invoice {
    sellOrderNumber: string;
    warehouseId: string;
    sellDate: string;
    deliveryDate: string;
    scenario: "A" | "B" | "";
}

interface InvoiceError {
    sellOrderNumber: string;
    warehouseId: string;
    sellDate: string;
    deliveryDate: string;
}

interface Props {
    onUpdate: (data: Invoice) => void;
    initialData?: {
        sellOrderNumber: string;
        warehouseId?: string;
        sellDate?: string;
        deliveryDate?: string;
        scenario?: "A" | "B" | "";
    };
    isWarehouseLocked?: boolean;
    currentSaleId?: string;
    onUserModifiedInvoiceNo?: () => void;
}



const SellInvoiceData = React.forwardRef(({ onUpdate, initialData, isWarehouseLocked, currentSaleId, onUserModifiedInvoiceNo }: Props, ref) => {
    /* ---------- Refs ---------- */
    const sellOrderNumberRef = useRef<HTMLInputElement>(null);
    const warehouseRef = useRef<HTMLSelectElement>(null);

    /* ---------- States ---------- */
    const [invoice, setInvoice] = useState<Invoice>({
        sellOrderNumber: "",
        warehouseId: "",
        sellDate: formatDateYYYYMMDD(null),
        deliveryDate: formatDateYYYYMMDD(null),
        scenario: initialData?.scenario || "A",
    });

    const [invoiceError, setInvoiceError] = useState<InvoiceError>({
        sellOrderNumber: "",
        warehouseId: "",
        sellDate: "",
        deliveryDate: "",
    });

    const [invoiceAvailability, setInvoiceAvailability] = useState<{
        checking: boolean;
        available: boolean | null;
        message: string;
    }>({
        checking: false,
        available: null,
        message: "",
    });

    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [currentUserRole, setCurrentUserRole] = useState<string>("");

    const initializedRef = useRef(false);
    const initialDataString = useMemo(() => JSON.stringify(initialData), [initialData]);

    /* -------- Fetch Warehouses -------- */
    useEffect(() => {
        const fetchWarehouses = async () => {
            try {
                const role = Cookies.get(STORAGE_KEYS.ROLE);
                if (role) setCurrentUserRole(role);

                let assignedWhId = "";
                const assignedWhCookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
                if (assignedWhCookie) {
                    try {
                        const parsed = JSON.parse(assignedWhCookie);
                        assignedWhId = parsed._id || parsed;
                    } catch (e) {
                        assignedWhId = assignedWhCookie;
                    }
                }

                const isSuperAdmin = role?.toLowerCase() === "superadmin" || role?.toLowerCase() === "super_admin";

                if (!isSuperAdmin && assignedWhId) {
                    let fullWh = getCachedWarehouse(assignedWhId);
                    if (!fullWh) {
                        const res = await axiosInstance.get(`${BACKEND_URL}/warehouses/${assignedWhId}`, {
                            headers: { },
                        });
                        fullWh = res.data.data || res.data;
                        if (fullWh) setCachedWarehouse(assignedWhId, fullWh);
                    }

                    if (fullWh) {
                        setWarehouses([fullWh]);
                        setInvoice(prev => {
                            const updated = { ...prev, warehouseId: fullWh._id };
                            onUpdate(updated);
                            return updated;
                        });
                    }
                    return;
                }

                const res = await axiosInstance.get(`${BACKEND_URL}/warehouses?namesOnly=true`);
                if (res.data.success) {
                    setWarehouses(res.data.data);
                }
            } catch (error) {
                console.error("Error fetching warehouses", error);
            }
        };
        fetchWarehouses();
    }, []);

    /* -------- Auto-select First Warehouse if none selected -------- */
    useEffect(() => {
        if (warehouses.length > 0 && !invoice.warehouseId) {
            const firstWh = warehouses[0]._id;
            setInvoice(prev => {
                if (prev.warehouseId) return prev; // already set, don't overwrite
                const updated = { ...prev, warehouseId: firstWh };
                onUpdate(updated);
                return updated;
            });
        }
    }, [warehouses, invoice.warehouseId]);

    /* -------- Initialization Effect -------- */
    useEffect(() => {
        if (!initializedRef.current) {
            let defaultWarehouseId = "";
            try {
                const cookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
                if (cookie) {
                    const wh = JSON.parse(cookie);
                    if (wh && wh._id) defaultWarehouseId = wh._id;
                }
            } catch (e) {
                console.error("Error parsing warehouse cookie", e);
            }

            const data: Invoice = {
                sellOrderNumber: initialData?.sellOrderNumber || "",
                warehouseId: initialData?.warehouseId || defaultWarehouseId,
                sellDate: formatDateYYYYMMDD(initialData?.sellDate),
                deliveryDate: formatDateYYYYMMDD(initialData?.deliveryDate),
                scenario: (initialData?.scenario as "" | "A" | "B") || "A",
            };

            setInvoice(data);
            onUpdate(data);
            initializedRef.current = true;
        }
    }, [initialDataString]);

    /* -------- Keep Sell Order Number Synced -------- */
    // Since Sell Order Number is fetched asynchronously in Create Mode, we need to update it when it arrives.
    useEffect(() => {
        if (initialData?.sellOrderNumber && initialData.sellOrderNumber !== invoice.sellOrderNumber) {
            setInvoice(prev => ({ ...prev, sellOrderNumber: initialData.sellOrderNumber! }));
        }
    }, [initialData?.sellOrderNumber]);

    /* -------- Keep Scenario Synced -------- */
    useEffect(() => {
        if (initialData?.scenario && initialData.scenario !== invoice.scenario) {
            setInvoice(prev => ({ ...prev, scenario: initialData.scenario! }));
        }
    }, [initialData?.scenario]);

    /* ------- Input Config (for loop rendering) ------- */
    // Moved to separate render to handle select vs input

    /* ---------- Handlers ---------- */
    const checkInvoiceAvailability = async (num: string) => {
        const formatted = normalizeSellInvoiceNo(num);
        const trimmed = formatted.trim();
        if (!trimmed) {
            setInvoiceError((prev) => ({ ...prev, sellOrderNumber: "Sale Order No. is required" }));
            setInvoiceAvailability({ checking: false, available: false, message: "Sale Order No. is required" });
            return;
        }

        try {
            setInvoiceAvailability({ checking: true, available: null, message: "Checking..." });
            const currentIdParam = currentSaleId ? `&currentId=${currentSaleId}` : "";
            const res = await axiosInstance.get(
                `${BACKEND_URL}/sells/check-invoice-no?invoiceNo=${encodeURIComponent(trimmed)}${currentIdParam}`
            );
            if (res.data.success) {
                if (res.data.available) {
                    setInvoiceAvailability({
                        checking: false,
                        available: true,
                        message: "Available",
                    });
                    setInvoiceError((prev) => ({ ...prev, sellOrderNumber: "" }));
                } else {
                    setInvoiceAvailability({
                        checking: false,
                        available: false,
                        message: res.data.message || "Invoice number already exists",
                    });
                    setInvoiceError((prev) => ({
                        ...prev,
                        sellOrderNumber: res.data.message || "Invoice number already exists",
                    }));
                }
            }
        } catch (err: any) {
            console.error("Error checking invoice availability", err);
            setInvoiceAvailability({ checking: false, available: null, message: "" });
        }
    };

    const handleInvoiceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === "sellOrderNumber") {
            setInvoiceAvailability({ checking: false, available: null, message: "" });
            onUserModifiedInvoiceNo?.();
        }

        if (invoiceError[name as keyof InvoiceError]) {
            setInvoiceError((prev) => ({ ...prev, [name]: "" }));
        }

        if (name === "sellDate") {
            const updatedSO = updateInvoiceNoFY(invoice.sellOrderNumber, value);
            const updated = { ...invoice, sellDate: value, sellOrderNumber: updatedSO };
            setInvoice(updated);
            onUpdate(updated);
            return;
        }

        const updated = { ...invoice, [name]: value };
        setInvoice(updated);
        onUpdate(updated);
    };

    const handleInvoiceBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === "sellOrderNumber") {
            const formatted = normalizeSellInvoiceNo(value);
            if (formatted !== value) {
                const updated = { ...invoice, sellOrderNumber: formatted };
                setInvoice(updated);
                onUpdate(updated);
            }
            checkInvoiceAvailability(formatted);
        } else {
            validateField(name, value);
        }
    };

    const validateField = (name: string, value: string) => {
        let error = "";

        switch (name) {
            case "sellOrderNumber":
                if (!value.trim()) error = "Sale Order No. is required";
                break;
            case "warehouseId":
                if (!value.trim()) error = "Warehouse is required";
                break;
            default:
                break;
        }

        setInvoiceError((prev) => ({ ...prev, [name]: error }));
        return error === "";
    };

    // Expose validate() to parent
    useImperativeHandle(ref, () => ({
        validate: () => {
            let valid = true;

            // Validate Invoice No
            if (!validateField("sellOrderNumber", invoice.sellOrderNumber) || invoiceAvailability.available === false) {
                if (valid) sellOrderNumberRef.current?.focus();
                valid = false;
            }

            // Validate Warehouse
            if (!validateField("warehouseId", invoice.warehouseId)) {
                if (valid) warehouseRef.current?.focus();
                valid = false;
            }

            return valid;
        },
    }));

    /* ------- Render ------- */
    return (
        <div className="p-3">
            {/* Scenario Selection - MOVED TO TOP */}
            <div className="w-full mb-4 p-3 bg-slate-50 dark:bg-gray-900/50 rounded-lg border border-slate-200 dark:border-neutral-800 shadow-sm">
                {/* <Label required>Scenario Select</Label> */}
                <div className="flex gap-8 items-center">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input
                            type="radio"
                            name="scenario"
                            value="A"
                            checked={invoice.scenario === "A"}
                            onChange={handleInvoiceChange}
                            className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 dark:border-gray-600 rounded-full cursor-pointer"
                        />
                        <div className="flex flex-col">
                            <span className={`text-sm font-semibold ${invoice.scenario === 'A' ? 'text-green-600 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>With GSTIN</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">GSTIN Mandatory</span>
                        </div>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input
                            type="radio"
                            name="scenario"
                            value="B"
                            checked={invoice.scenario === "B"}
                            onChange={handleInvoiceChange}
                            className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 dark:border-gray-600 rounded-full cursor-pointer"
                        />
                        <div className="flex flex-col">
                            <span className={`text-sm font-semibold ${invoice.scenario === 'B' ? 'text-green-600 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>Without GSTIN</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">No GSTIN / PAN Optional</span>
                        </div>
                    </label>

                    {!invoice.scenario && (
                        <div className="ml-auto flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-md border border-amber-200 dark:border-amber-800/30">
                            <span className="text-xs font-medium italic animate-pulse">Please select a scenario to proceed</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Invoice Number */}
                <div className="md:col-span-1">
                    <div className="flex items-center justify-between">
                        <Label>
                            <RiNumbersFill className="ml-0.5 dark:text-white/90 text-gray-800" size={18} />
                            Sale Order No.
                        </Label>
                        {invoiceAvailability.checking && (
                            <span className="text-xs text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
                                <RiLoader4Line className="animate-spin" size={13} /> Checking...
                            </span>
                        )}
                        {!invoiceAvailability.checking && invoiceAvailability.available === true && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                <RiCheckLine size={14} /> Available
                            </span>
                        )}
                        {!invoiceAvailability.checking && invoiceAvailability.available === false && (
                            <span className="text-xs text-red-500 font-semibold flex items-center gap-1">
                                <RiErrorWarningLine size={13} /> Already Exists
                            </span>
                        )}
                    </div>
                    <Input
                        ref={sellOrderNumberRef}
                        type="text"
                        name="sellOrderNumber"
                        id="sellOrderNumber"
                        placeholder={invoice.scenario === "B" ? "e.g. MD/25-26/01" : "e.g. MMH/25-26/01"}
                        value={invoice.sellOrderNumber}
                        onChange={handleInvoiceChange}
                        onBlur={handleInvoiceBlur}
                        className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 ${
                            invoiceError.sellOrderNumber || invoiceAvailability.available === false
                                ? "border-red-500 focus:ring-red-500"
                                : invoiceAvailability.available === true
                                ? "border-emerald-500 focus:ring-emerald-500 dark:border-emerald-600"
                                : "border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500"
                        }`}
                        hint={invoiceError.sellOrderNumber || (invoiceAvailability.available === false ? invoiceAvailability.message : "")}
                        error={Boolean(invoiceError.sellOrderNumber || invoiceAvailability.available === false)}
                        readOnly={false}
                    />
                </div>

                {/* Sale Date */}
                <div className="md:col-span-1">
                    <Label required>
                        <MdCalendarToday
                            className="ml-0.5 dark:text-white/90 text-gray-800"
                            size={18}
                        />
                        Sale Date
                    </Label>
                    <Input
                        type="date"
                        name="sellDate"
                        id="sellDate"
                        value={invoice.sellDate}
                        onChange={handleInvoiceChange}
                        className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500`}
                    />
                </div>

                {/* Delivery Date */}
                <div className="md:col-span-1">
                    <Label required>
                        <MdCalendarToday
                            className="ml-0.5 dark:text-white/90 text-gray-800"
                            size={18}
                        />
                        Delivery Date
                    </Label>
                    <Input
                        type="date"
                        name="deliveryDate"
                        id="deliveryDate"
                        value={invoice.deliveryDate}
                        onChange={handleInvoiceChange}
                        className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500`}
                    />
                </div>

                {currentUserRole === "SUPER_ADMIN" && (
                    <div className="md:col-span-1">
                        <Label required>Warehouse</Label>
                        <select
                            ref={warehouseRef}
                            name="warehouseId"
                            value={invoice.warehouseId}
                            onChange={handleInvoiceChange}
                            onBlur={handleInvoiceBlur}
                            className={`w-full px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 border ${invoiceError.warehouseId
                                ? "border-red-500 focus:ring-red-500"
                                : "border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500"
                                }`}
                            disabled={isWarehouseLocked}
                        >
                            <option value="">Select Warehouse</option>
                            {warehouses.map(w => (
                                <option key={w._id} value={w._id}>{w.name}</option>
                            ))}
                        </select>
                        {invoiceError.warehouseId && <p className="text-xs text-red-500 mt-1">{invoiceError.warehouseId}</p>}
                    </div>
                )}
            </div>
        </div>
    );
});

SellInvoiceData.displayName = "SellInvoiceData";
export default SellInvoiceData;