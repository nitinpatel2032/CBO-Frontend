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
import { getFiscalYearBounds } from "../../helper/dateUtils";

/* ---------- Icons ---------- */
// Invoice Number Icon
import { RiNumbersFill } from "react-icons/ri";
// Purchase Date Icon
import { MdCalendarToday } from "react-icons/md";


/* ---------- Interfaces ---------- */
interface Invoice {
  purchaseOrderNumber: string;
  type: string;
  purchaseDate: string;
  entryDate?: string;
  deliveryDate?: string;
}

interface InvoiceError {
  purchaseOrderNumber: string;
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
}

export interface PurchaseInvoiceDataRef {
  validate: () => boolean;
}

const PurchaseInvoiceData = React.forwardRef<PurchaseInvoiceDataRef, Props>(({ onUpdate, initialData, entryMode = false, editEntryMode = false, editMode = false }, ref) => {
  /* ---------- Refs ---------- */
  const purchaseOrderNumberRef = useRef<HTMLInputElement>(null);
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
    type: initialData?.type || "Purchase",
    purchaseDate: initialData?.purchaseDate || new Date().toISOString().split("T")[0],
    entryDate: initialData?.entryDate || new Date().toISOString().split("T")[0],
    deliveryDate: initialData?.deliveryDate || "",
  });

  const [invoiceError, setInvoiceError] = useState<InvoiceError>({
    purchaseOrderNumber: "",
    type: "",
    purchaseDate: "",
    entryDate: "",
    deliveryDate: "",
  });

  const initializedRef = useRef(false);
  /* -------- Keep Local State Synced with Parent Props -------- */
  useEffect(() => {
    if (!initializedRef.current) {
      const data = initialData || {
        purchaseOrderNumber: "",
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

        if (hasPOChange || hasDateChange || hasEntryDateChange || hasDeliveryDateChange || hasTypeChange) {
          return {
            ...prev,
            ...(initialData.purchaseOrderNumber !== undefined
              ? { purchaseOrderNumber: initialData.purchaseOrderNumber }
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
  }, [initialData?.purchaseOrderNumber, initialData?.purchaseDate, initialData?.entryDate, initialData?.deliveryDate, initialData?.type]);

  /* ------- Input Config (for loop rendering) ------- */
  const invoiceFields = (entryMode || editEntryMode)
    ? [
        {
          name: "purchaseOrderNumber" as const,
          label: "Purchase Order No.",
          placeholder: "Enter Purchase Order Number",
          type: "text",
          required: false,
          ref: purchaseOrderNumberRef,
          readOnly: true,
          disabled: true,
          className: "md:col-span-1",
          icon: (
            <RiNumbersFill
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
          readOnly: true,
          disabled: true,
          className: "md:col-span-1",
          icon: (
            <MdCalendarToday
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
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
          required: false,
          ref: purchaseOrderNumberRef,
          readOnly: true,
          disabled: editMode,
          className: "md:col-span-1",
          icon: (
            <RiNumbersFill
              className="ml-0.5 dark:text-white/90 text-gray-800"
              size={18}
            />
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

    if (invoiceError[name as keyof InvoiceError]) {
      setInvoiceError((prev) => ({ ...prev, [name]: "" }));
    }

    const updated = { ...invoice, [name]: value };
    setInvoice(updated);
    onUpdate(updated);
  };

  const handleInvoiceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const validateField = (name: string, value: string) => {
    let error = "";

    switch (name) {
      case "purchaseOrderNumber":
        if (!value.trim() && !entryMode && !editEntryMode) error = "Invoice number is required";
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

      // Check all fields in order
      for (const field of invoiceFields) {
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
      <div className={`w-full grid grid-cols-1 ${entryMode || editEntryMode ? "sm:grid-cols-2 md:grid-cols-4" : "md:grid-cols-3"} gap-4`}>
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

          return (
            <div key={field.name} className={field.className}>
              <Label required={field.required || false}>
                {field.icon}
                {field.label}
              </Label>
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
                  invoiceError[field.name]
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-200 dark:border-neutral-700 focus:ring-brand-500 focus:border-brand-500 dark:focus:border-brand-500"
                }`}
                hint={invoiceError[field.name]}
                error={Boolean(invoiceError[field.name])}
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
