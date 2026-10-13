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
import axiosInstance from "../../helper/axiosInstance";
import { BACKEND_URL } from "../../helper/BaseUrl";
import {
  getFiscalYearBounds,
  normalizePurchasePoNo,
  normalizePurchaseEntryNo,
  updatePoNoFY,
  updateEntryNoFY,
} from "../../helper/dateUtils";

/* ---------- Icons ---------- */
import { RiNumbersFill, RiCheckLine, RiErrorWarningLine, RiLoader4Line } from "react-icons/ri";
import { MdCalendarToday } from "react-icons/md";

/* ---------- Interfaces ---------- */
interface Invoice {
  purchaseOrderNumber: string;
  purchaseEntryNo?: string;
  type: string;
  purchaseDate: string;
  entryDate?: string;
  deliveryDate?: string;
}

interface InvoiceError {
  purchaseOrderNumber: string;
  purchaseEntryNo?: string;
  type: string;
  purchaseDate: string;
  entryDate?: string;
  deliveryDate?: string;
}

interface Props {
  onUpdate: (data: Invoice) => void;
  initialData?: Invoice;
  entryMode?: boolean;
  editEntryMode?: boolean;
  editMode?: boolean;
  currentPurchaseId?: string;
  currentEntryId?: string;
  onUserModifiedPONo?: () => void;
  onUserModifiedEntryNo?: () => void;
}

export interface PurchaseInvoiceDataRef {
  validate: () => boolean;
}

const PurchaseInvoiceData = React.forwardRef<PurchaseInvoiceDataRef, Props>(({
  onUpdate,
  initialData,
  entryMode = false,
  editEntryMode = false,
  editMode = false,
  currentPurchaseId,
  currentEntryId,
  onUserModifiedPONo,
  onUserModifiedEntryNo,
}, ref) => {
  /* ---------- Refs ---------- */
  const purchaseOrderNumberRef = useRef<HTMLInputElement>(null);
  const purchaseEntryNoRef = useRef<HTMLInputElement>(null);
  const purchaseDateRef = useRef<HTMLInputElement>(null);
  const entryDateRef = useRef<HTMLInputElement>(null);
  const deliveryDateRef = useRef<HTMLInputElement>(null);

  const activeDateForFY = (entryMode || editEntryMode)
    ? (initialData?.entryDate ? new Date(initialData.entryDate) : new Date())
    : (initialData?.purchaseDate ? new Date(initialData.purchaseDate) : new Date());

  const fyBounds = useMemo(() => {
    return getFiscalYearBounds(activeDateForFY);
  }, [activeDateForFY]);

  /* ---------- States ---------- */
  const [invoice, setInvoice] = useState<Invoice>({
    purchaseOrderNumber: initialData?.purchaseOrderNumber || "",
    purchaseEntryNo: initialData?.purchaseEntryNo || "",
    type: initialData?.type || "Purchase",
    purchaseDate: initialData?.purchaseDate || new Date().toISOString().split("T")[0],
    entryDate: initialData?.entryDate || new Date().toISOString().split("T")[0],
    deliveryDate: initialData?.deliveryDate || "",
  });

  const [invoiceError, setInvoiceError] = useState<InvoiceError>({
    purchaseOrderNumber: "",
    purchaseEntryNo: "",
    type: "",
    purchaseDate: "",
    entryDate: "",
    deliveryDate: "",
  });

  const [poAvailability, setPoAvailability] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: "",
  });

  const [entryAvailability, setEntryAvailability] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: "",
  });

  const checkPOAvailability = async (num: string) => {
    const formatted = normalizePurchasePoNo(num);
    const trimmed = formatted.trim();
    if (!trimmed) {
      setInvoiceError((prev) => ({ ...prev, purchaseOrderNumber: "PO/Invoice number is required" }));
      setPoAvailability({ checking: false, available: false, message: "PO/Invoice number is required" });
      return;
    }

    try {
      setPoAvailability({ checking: true, available: null, message: "Checking..." });
      const currentIdParam = currentPurchaseId ? `&excludeId=${currentPurchaseId}` : "";
      const res = await axiosInstance.get(
        `${BACKEND_URL}/purchases/check-invoice-no?invoiceNo=${encodeURIComponent(trimmed)}${currentIdParam}`
      );
      if (res.data.success) {
        if (res.data.available) {
          setPoAvailability({
            checking: false,
            available: true,
            message: "Available",
          });
          setInvoiceError((prev) => ({ ...prev, purchaseOrderNumber: "" }));
        } else {
          setPoAvailability({
            checking: false,
            available: false,
            message: res.data.message || "Invoice number already exists",
          });
          setInvoiceError((prev) => ({
            ...prev,
            purchaseOrderNumber: res.data.message || "Invoice number already exists",
          }));
        }
      }
    } catch (err: any) {
      console.error("Error checking PO availability", err);
      setPoAvailability({ checking: false, available: null, message: "" });
    }
  };

  const checkEntryAvailability = async (num: string) => {
    const formatted = normalizePurchaseEntryNo(num);
    const trimmed = formatted.trim();
    if (!trimmed) {
      if (entryMode || editEntryMode) {
        setInvoiceError((prev) => ({ ...prev, purchaseEntryNo: "Entry number is required" }));
        setEntryAvailability({ checking: false, available: false, message: "Entry number is required" });
      }
      return;
    }

    try {
      setEntryAvailability({ checking: true, available: null, message: "Checking..." });
      const currentIdParam = currentEntryId ? `&excludeId=${currentEntryId}` : "";
      const res = await axiosInstance.get(
        `${BACKEND_URL}/purchases/check-entry-no?purchaseEntryNo=${encodeURIComponent(trimmed)}${currentIdParam}`
      );
      if (res.data.success) {
        if (res.data.available) {
          setEntryAvailability({
            checking: false,
            available: true,
            message: "Available",
          });
          setInvoiceError((prev) => ({ ...prev, purchaseEntryNo: "" }));
        } else {
          setEntryAvailability({
            checking: false,
            available: false,
            message: res.data.message || "Entry number already exists",
          });
          setInvoiceError((prev) => ({
            ...prev,
            purchaseEntryNo: res.data.message || "Entry number already exists",
          }));
        }
      }
    } catch (err: any) {
      console.error("Error checking Entry availability", err);
      setEntryAvailability({ checking: false, available: null, message: "" });
    }
  };

  const initializedRef = useRef(false);
  /* -------- Keep Local State Synced with Parent Props -------- */
  useEffect(() => {
    if (!initializedRef.current) {
      const data = initialData || {
        purchaseOrderNumber: "",
        purchaseEntryNo: "",
        type: "Purchase",
        purchaseDate: new Date().toISOString().split("T")[0],
        entryDate: new Date().toISOString().split("T")[0],
        deliveryDate: "",
      };
      setInvoice(data);
      onUpdate(data);
      initializedRef.current = true;
    } else if (initialData) {
      setInvoice((prev) => {
        const hasPOChange =
          initialData.purchaseOrderNumber !== undefined &&
          initialData.purchaseOrderNumber !== prev.purchaseOrderNumber;
        const hasEntryNoChange =
          initialData.purchaseEntryNo !== undefined &&
          initialData.purchaseEntryNo !== prev.purchaseEntryNo;
        const hasDateChange =
          initialData.purchaseDate !== undefined &&
          initialData.purchaseDate !== prev.purchaseDate;
        const hasEntryDateChange =
          initialData.entryDate !== undefined &&
          initialData.entryDate !== prev.entryDate;
        const hasDeliveryDateChange =
          initialData.deliveryDate !== undefined &&
          initialData.deliveryDate !== prev.deliveryDate;
        const hasTypeChange =
          initialData.type !== undefined && initialData.type !== prev.type;

        if (hasPOChange || hasEntryNoChange || hasDateChange || hasEntryDateChange || hasDeliveryDateChange || hasTypeChange) {
          return {
            ...prev,
            ...(initialData.purchaseOrderNumber !== undefined
              ? { purchaseOrderNumber: initialData.purchaseOrderNumber }
              : {}),
            ...(initialData.purchaseEntryNo !== undefined
              ? { purchaseEntryNo: initialData.purchaseEntryNo }
              : {}),
            ...(initialData.purchaseDate !== undefined
              ? { purchaseDate: initialData.purchaseDate }
              : {}),
            ...(initialData.entryDate !== undefined
              ? { entryDate: initialData.entryDate }
              : {}),
            ...(initialData.deliveryDate !== undefined
              ? { deliveryDate: initialData.deliveryDate }
              : {}),
            ...(initialData.type !== undefined ? { type: initialData.type } : {}),
          };
        }
        return prev;
      });
    }
  }, [initialData?.purchaseOrderNumber, initialData?.purchaseEntryNo, initialData?.purchaseDate, initialData?.entryDate, initialData?.deliveryDate, initialData?.type]);

  /* ------- Input Config (for loop rendering) ------- */
  const invoiceFields = (entryMode || editEntryMode)
    ? [
        {
          name: "purchaseOrderNumber" as const,
          label: "PO Number / Invoice No.",
          placeholder: "Enter PO / Invoice Number",
          type: "text",
          required: true,
          ref: purchaseOrderNumberRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <RiNumbersFill
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
          headerRight: (
            <div className="flex items-center gap-1">
              {poAvailability.checking && (
                <span className="text-xs text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
                  <RiLoader4Line className="animate-spin" size={13} /> Checking...
                </span>
              )}
              {!poAvailability.checking && poAvailability.available === true && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <RiCheckLine size={14} /> Available
                </span>
              )}
              {!poAvailability.checking && poAvailability.available === false && (
                <span className="text-xs text-red-500 font-semibold flex items-center gap-1">
                  <RiErrorWarningLine size={13} /> Already Exists
                </span>
              )}
            </div>
          ),
        },
        {
          name: "purchaseEntryNo" as const,
          label: "Purchase Entry No.",
          placeholder: "Enter Entry Number",
          type: "text",
          required: true,
          ref: purchaseEntryNoRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <RiNumbersFill
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
          headerRight: (
            <div className="flex items-center gap-1">
              {entryAvailability.checking && (
                <span className="text-xs text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
                  <RiLoader4Line className="animate-spin" size={13} /> Checking...
                </span>
              )}
              {!entryAvailability.checking && entryAvailability.available === true && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <RiCheckLine size={14} /> Available
                </span>
              )}
              {!entryAvailability.checking && entryAvailability.available === false && (
                <span className="text-xs text-red-500 font-semibold flex items-center gap-1">
                  <RiErrorWarningLine size={13} /> Already Exists
                </span>
              )}
            </div>
          ),
        },
        {
          name: "entryDate" as const,
          label: "Entry Date",
          placeholder: "Select Entry Date",
          type: "date",
          required: true,
          ref: entryDateRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
        },
        {
          name: "purchaseDate" as const,
          label: "PO Date",
          placeholder: "PO Date",
          type: "date",
          required: false,
          ref: purchaseDateRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
        },
        {
          name: "deliveryDate" as const,
          label: "Delivery Date",
          placeholder: "Select Delivery Date",
          type: "date",
          required: false,
          ref: deliveryDateRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
        },
      ]
    : [
        {
          name: "purchaseOrderNumber" as const,
          label: "Purchase Order No.",
          placeholder: "Enter Purchase Order Number",
          type: "text",
          required: true,
          ref: purchaseOrderNumberRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <RiNumbersFill
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
          headerRight: (
            <div className="flex items-center gap-1">
              {poAvailability.checking && (
                <span className="text-xs text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
                  <RiLoader4Line className="animate-spin" size={13} /> Checking...
                </span>
              )}
              {!poAvailability.checking && poAvailability.available === true && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <RiCheckLine size={14} /> Available
                </span>
              )}
              {!poAvailability.checking && poAvailability.available === false && (
                <span className="text-xs text-red-500 font-semibold flex items-center gap-1">
                  <RiErrorWarningLine size={13} /> Already Exists
                </span>
              )}
            </div>
          ),
        },
        {
          name: "purchaseDate" as const,
          label: "Purchase Date",
          placeholder: "Select Date",
          type: "date",
          required: true,
          ref: purchaseDateRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
        },
        {
          name: "deliveryDate" as const,
          label: "Delivery Date",
          placeholder: "Select Delivery Date",
          type: "date",
          required: false,
          ref: deliveryDateRef,
          readOnly: false,
          disabled: false,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
          ),
        },
      ];

  /* ---------- Handlers ---------- */
  const handleInvoiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "purchaseOrderNumber") {
      setPoAvailability({ checking: false, available: null, message: "" });
      onUserModifiedPONo?.();
    }
    if (name === "purchaseEntryNo") {
      setEntryAvailability({ checking: false, available: null, message: "" });
      onUserModifiedEntryNo?.();
    }

    if (invoiceError[name as keyof InvoiceError]) {
      setInvoiceError((prev) => ({ ...prev, [name]: "" }));
    }

    if (name === "purchaseDate") {
      const updatedPo = updatePoNoFY(invoice.purchaseOrderNumber, value);
      const updated = { ...invoice, purchaseDate: value, purchaseOrderNumber: updatedPo };
      setInvoice(updated);
      onUpdate(updated);
      return;
    }

    if (name === "entryDate") {
      const updatedEntry = updateEntryNoFY(invoice.purchaseEntryNo || "", value);
      const updated = { ...invoice, entryDate: value, purchaseEntryNo: updatedEntry };
      setInvoice(updated);
      onUpdate(updated);
      return;
    }

    const updated = { ...invoice, [name]: value };
    setInvoice(updated);
    onUpdate(updated);
  };

  const handleInvoiceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "purchaseOrderNumber") {
      const formatted = normalizePurchasePoNo(value);
      if (formatted !== value) {
        const updated = { ...invoice, purchaseOrderNumber: formatted };
        setInvoice(updated);
        onUpdate(updated);
      }
      checkPOAvailability(formatted);
    } else if (name === "purchaseEntryNo") {
      const formatted = normalizePurchaseEntryNo(value);
      if (formatted !== value) {
        const updated = { ...invoice, purchaseEntryNo: formatted };
        setInvoice(updated);
        onUpdate(updated);
      }
      if (entryMode || editEntryMode) {
        checkEntryAvailability(formatted);
      }
    } else {
      validateField(name, value);
    }
  };

  const validateField = (name: string, value: string) => {
    let error = "";

    switch (name) {
      case "purchaseOrderNumber":
        if (!value.trim()) error = "PO/Invoice number is required";
        break;
      case "purchaseEntryNo":
        if ((entryMode || editEntryMode) && !value.trim()) error = "Entry number is required";
        break;
      case "type":
        if (!value.trim()) error = "Type is required";
        break;
      case "purchaseDate":
        if (!value && !entryMode && !editEntryMode) error = "Purchase date is required";
        break;
      case "entryDate":
        if ((entryMode || editEntryMode) && !value) error = "Entry date is required";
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

      // Validate PO availability
      if (!validateField("purchaseOrderNumber", invoice.purchaseOrderNumber) || poAvailability.available === false) {
        if (valid) purchaseOrderNumberRef.current?.focus();
        valid = false;
      }

      // Validate Entry availability
      if ((entryMode || editEntryMode) && (!validateField("purchaseEntryNo", invoice.purchaseEntryNo || "") || entryAvailability.available === false)) {
        if (valid) purchaseEntryNoRef.current?.focus();
        valid = false;
      }

      // Check all remaining fields in order
      for (const field of invoiceFields) {
        if (field.name === "purchaseOrderNumber" || field.name === "purchaseEntryNo") continue;
        const name = field.name;
        const value = invoice[name];
        const isValid = validateField(name, value === undefined ? "" : String(value));

        if (!isValid && valid) {
          // Focus only the first invalid field
          field.ref.current?.focus();
          valid = false;
        }
      }

      return valid;
    },
  }));

  /* ------- Render ------- */
  return (
    <div className="p-3">
      <div className={`w-full grid grid-cols-1 ${entryMode || editEntryMode ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5" : "md:grid-cols-3"} gap-4`}>
        {invoiceFields.map((field) => {
          const isReadOnly = field.readOnly;
          const isDisabled = field.disabled;

          const rawValue = invoice[field.name];
          let formattedValue = (rawValue ?? "");
          if (field.type === "date" && rawValue) {
            if (typeof rawValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
              formattedValue = rawValue;
            } else if (typeof rawValue === "string" && rawValue.includes("T")) {
              formattedValue = rawValue.split("T")[0];
            } else {
              const d = new Date(rawValue);
              if (!isNaN(d.getTime())) {
                formattedValue = d.toISOString().split("T")[0];
              }
            }
          }

          const isPo = field.name === "purchaseOrderNumber";
          const isEntry = field.name === "purchaseEntryNo";
          const isAvailError = (isPo && poAvailability.available === false) || (isEntry && entryAvailability.available === false);
          const isAvailSuccess = (isPo && poAvailability.available === true) || (isEntry && entryAvailability.available === true);
          const customHint = invoiceError[field.name] || (isPo && poAvailability.available === false ? poAvailability.message : "") || (isEntry && entryAvailability.available === false ? entryAvailability.message : "");

          return (
            <div key={field.name} className={field.className}>
              <div className="flex items-center justify-between">
                <Label required={field.required || false}>
                  {field.icon}
                  {field.label}
                </Label>
                {(field as any).headerRight}
              </div>
              <Input
                ref={field.ref}
                type={field.type}
                name={field.name}
                id={field.name}
                placeholder={field.placeholder}
                value={formattedValue}
                onChange={handleInvoiceChange}
                onBlur={handleInvoiceBlur}
                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${
                  isReadOnly || isDisabled
                    ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed text-black"
                    : "bg-white dark:bg-gray-950"
                } ${
                  invoiceError[field.name] || isAvailError
                    ? "border-red-500 focus:ring-red-500"
                    : isAvailSuccess
                    ? "border-emerald-500 focus:ring-emerald-500 dark:border-emerald-600"
                    : "border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500"
                }`}
                hint={customHint}
                error={Boolean(invoiceError[field.name] || isAvailError)}
                readOnly={isReadOnly}
                disabled={isDisabled}
                min={
                  field.name === "entryDate" && editEntryMode
                    ? fyBounds.minDate
                    : field.name === "purchaseDate" && editMode && !entryMode && !editEntryMode
                    ? fyBounds.minDate
                    : undefined
                }
                max={
                  field.name === "entryDate" && editEntryMode
                    ? fyBounds.maxDate
                    : field.name === "purchaseDate" && editMode && !entryMode && !editEntryMode
                    ? fyBounds.maxDate
                    : undefined
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

PurchaseInvoiceData.displayName = "PurchaseInvoiceData";
export default PurchaseInvoiceData;
