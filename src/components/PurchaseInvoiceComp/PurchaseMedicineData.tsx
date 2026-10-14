import React, {
  useRef,
  useState,
  useImperativeHandle,
  useEffect,
} from "react";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";

/* ---------- Storage ---------- */

/* ---------- Icons ---------- */
import { IoMdAdd, IoMdRemove, IoMdSad } from "react-icons/io";
import { IoSearch } from "react-icons/io5";
import { MdLocalPharmacy } from "react-icons/md";
import { GoInfo } from "react-icons/go";
import { MdDelete } from "react-icons/md";
import { RiResetLeftFill } from "react-icons/ri";
import { IoDuplicate } from "react-icons/io5";

import { autoFormatMonthYear, isValidMonthYear, formatExpiryInMonths, formatExpiryInMMYY } from "../../helper/dateUtils";

/* ---------- Components ---------- */
import PurchaseCheckout from "./PurchaseCheckout";

/* ---------- Server ---------- */
import axiosInstance from '../../helper/axiosInstance';
import { BACKEND_URL } from "../../helper/BaseUrl";

/* ---------- UI ---------- */
import Spinner from "../ui/Spinner/Spinner";

/* ---------- Alert ---------- */
import Swal from "sweetalert2";
import Textarea from "../form/input/TextArea";

/* ---------- Interfaces ---------- */
interface MedicineInfo {
  productId?: string;
  name: string;
  composition?: string;
  specification?: string;
  category?: string;
  hsnCode?: string;
  packSize: string;
  batchNumber?: string;
  expiryDate?: string;
  quantity: number | string;
  caseLot: number | string;
  mrp: number | string;
  purchasePrice: number | string;
  gstRate?: number | string;
  gstAmount?: number | string;
  deliveryDate: string;
  isFromSearch?: boolean;
  itemCode?: string;
  manufacturingDate?: string;
  totalPrice: number | string;
  shelfLifeMonths?: number;
}

interface MedicineInfoError {
  [key: string]: string;
}

interface MedicineSearchInfo extends MedicineInfo {
  _id: string;
  medicineCode: string;
  composition?: string;
  specification?: string;
  batches?: {
    batchNumber: string;
    expiryDate: string;
    quantity: number;
    mrp: number;
    purchasePrice: number;
  }[];
}

interface CheckoutInfo {
  grossAmount: number;
  totalGST: number;
  netAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
  cylinderCharges: { hsnCode: string; gstRate: number; rate: number; gstAmount: number; totalAmount: number };
}

interface MedicineFieldConfig {
  name: keyof MedicineInfo;
  label: string;
  type: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface Props {
  loading: boolean;
  entryMode?: boolean;
  onUpdate: (data: {
    medicine: MedicineInfo[];
    checkout: CheckoutInfo;
  }) => void;
  initialItems?: MedicineInfo[];
  paymentTerms?: string;
  onPaymentTermsChange?: (value: string) => void;
  editEntryMode?: boolean;
  purchaseStatus?: string;
  isIntra: boolean;
  initialCylinderCharges?: CheckoutInfo["cylinderCharges"];
}

const PurchaseMedicine = React.forwardRef<{ validate: () => boolean }, Props>(
  (
    {
      onUpdate,
      loading,
      entryMode,
      initialItems,
      paymentTerms,
      onPaymentTermsChange,
      editEntryMode,
      purchaseStatus,
      isIntra,
      initialCylinderCharges,
    },
    ref,
  ) => {
    /* ---------- States ---------- */
    const [medicines, setMedicines] = useState<MedicineInfo[]>(
      initialItems || [],
    );
    const [medicineErrors, setMedicineErrors] = useState<MedicineInfoError[]>(
      [],
    );

    // Dynamic refs for all fields
    const inputRefs = useRef<
      Record<
        string,
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
      >
    >({});

    const initializedRef = useRef(false);

    /* ---------- Update medicines when initialItems changes ---------- */
    useEffect(() => {
      const processItems = (items: MedicineInfo[]) => {
        return items.map((item) => {
          return {
            ...item,
            expiryDate: entryMode || editEntryMode
              ? formatExpiryInMMYY(item.expiryDate, item.manufacturingDate)
              : formatExpiryInMonths(item.expiryDate, item.manufacturingDate),
          };
        });
      };

      if (initialItems && initialItems.length > 0 && !initializedRef.current) {
        setMedicines(processItems(initialItems));
        initializedRef.current = true;
      } else if (
        initialItems &&
        initialItems.length > 0 &&
        initializedRef.current &&
        JSON.stringify(initialItems) !== JSON.stringify(medicines)
      ) {
        setMedicines(processItems(initialItems));
      }
    }, [initialItems]);

    const medicineFields: MedicineFieldConfig[] = [
      {
        name: "name",
        label: "Product Name",
        type: "text",
        placeholder: "Enter product name",
        required: true,
      },
      {
        name: "composition",
        label: "Composition",
        type: "text",
        placeholder: "Enter composition",
      },
      {
        name: "category",
        label: "Category",
        placeholder: "Enter category name",
        type: "select",
        options: [
          "Tablet",
          "Capsule",
          "Syrup",
          "Injection",
          "Cream",
          "Drop",
          "Ointment",
        ],
      },
      {
        name: "packSize",
        label: "Pack Size",
        placeholder: "Enter pack size",
        type: "text",
        required: true,
      },
      {
        name: "caseLot",
        label: "Case Lot",
        placeholder: "Enter case lot",
        type: "text",
      },
      {
        name: "hsnCode",
        label: "HSN Code",
        placeholder: "Enter HSN Code",
        type: "text",
      },
      {
        name: "batchNumber",
        label: "Batch Number",
        placeholder: "Enter batch number",
        type: "text",
      },
      {
        name: "itemCode",
        label: "Item Code",
        placeholder: "Enter item code",
        type: "text",
      },
      {
        name: "manufacturingDate",
        label: "Mfg Date",
        placeholder: "MM/YY",
        type: "text",
      },
      {
        name: "expiryDate",
        label: "Expiry",
        placeholder: entryMode || editEntryMode ? "MM/YY" : "e.g. 24",
        type: "text",
        required: false,
      },
      {
        name: "mrp",
        label: "MRP",
        placeholder: "Enter price",
        type: "text",
        required: true,
      },
      {
        name: "purchasePrice",
        label: "Purchase Price",
        placeholder: "Enter purchase price",
        type: "text",
        required: true,
      },
      {
        name: "gstRate",
        label: "GST Rate (%)",
        type: "text",
        placeholder: "Enter GST rate",
        required: true,
      },
    ];

    /* ---------- Search Medicine States ---------- */
    const [searchMedicine, setSearchMedicine] = useState("");
    const [searchMedicineLoading, setSearchMedicineLoading] = useState(false);
    const [allProducts, setAllProducts] = useState<MedicineSearchInfo[]>([]);
    const [medicineDetails, setMedicineDetails] = useState<
      MedicineSearchInfo[]
    >([]);
    const [medicineDetailsError, setMedicineDetailsError] = useState("");
    const [showProductDropdown, setShowProductDropdown] =
      useState<boolean>(false);
    const productDropdownRef = useRef<HTMLDivElement>(null);

    /* ---------- Checkout States ---------- */
    const [checkout, setCheckout] = useState<CheckoutInfo>({
      grossAmount: 0,
      totalGST: 0,
      netAmount: 0,
      paidAmount: 0,
      dueAmount: 0,
      status: "completed",
      cylinderCharges: initialCylinderCharges || { hsnCode: "", gstRate: 0, rate: 0, gstAmount: 0, totalAmount: 0 },
    });
    const [cylinderCharges, setCylinderCharges] = useState<{
      hsnCode: string; gstRate: number | string; rate: number | string; gstAmount: number; totalAmount: number;
    }>(
      initialCylinderCharges || { hsnCode: "", gstRate: "", rate: "", gstAmount: 0, totalAmount: 0 },
    );
    const cylinderChargesTouchedRef = useRef(false);

    useEffect(() => {
      if (initialCylinderCharges && !cylinderChargesTouchedRef.current) {
        setCylinderCharges((current) => JSON.stringify(current) === JSON.stringify(initialCylinderCharges) ? current : initialCylinderCharges);
      }
    }, [initialCylinderCharges]);

    useEffect(() => {
      onUpdate({ medicine: medicines, checkout });
    }, [medicines, checkout]);

    /* ---------- Fetch All Products On-Demand ---------- */
    const fetchAllProducts = async () => {
      if (allProducts.length > 0) return; // Avoid duplicate fetching if already loaded
      setSearchMedicineLoading(true);
      try {
        const res = await axiosInstance.get(
          `${BACKEND_URL}/purchases/search-purchase-medicine`);
        const products = res.data.medicines || [];
        setAllProducts(products);
        setMedicineDetails(products); // Show all by default
        setMedicineDetailsError("");
      } catch (err: any) {
        setAllProducts([]);
        setMedicineDetails([]);
        setMedicineDetailsError(
          err?.response?.data?.message || "Failed to load products",
        );
      } finally {
        setSearchMedicineLoading(false);
      }
    };

    /* ---------- Filter Products Locally ---------- */
    useEffect(() => {
      if (!searchMedicine.trim()) {
        // Show all products when search is empty
        setMedicineDetails(allProducts);
        setMedicineDetailsError("");
        return;
      }

      // Filter products locally
      const searchLower = searchMedicine.toLowerCase();
      const filtered = allProducts.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchLower) ||
          p.composition?.toLowerCase().includes(searchLower) ||
          p.specification?.toLowerCase().includes(searchLower) ||
          p.category?.toLowerCase().includes(searchLower) ||
          p.hsnCode?.includes(searchMedicine),
      );

      setMedicineDetails(filtered);
      setMedicineDetailsError(filtered.length === 0 ? "No products found" : "");
    }, [searchMedicine, allProducts]);

    /* ---------- Close Dropdown on Outside Click ---------- */
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          productDropdownRef.current &&
          !productDropdownRef.current.contains(event.target as Node)
        ) {
          setShowProductDropdown(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* ---------- Select Medicine from Search ---------- */
    const handleSelectMedicine = (med: MedicineSearchInfo, batch?: any) => {
      const purchasePrice =
        Number(batch?.purchasePrice || med.purchasePrice) || 0;
      const gstRate = Number(med.gstRate) || 0;
      const gstAmount = (purchasePrice * gstRate) / 100;
      const totalPrice = purchasePrice + gstAmount;

      const selectData = {
        productId: med._id,
        name: med.name,
        composition: med.composition || "",
        specification: med.specification || "",
        category: med.category ?? "",
        hsnCode: "", // Always empty - user must enter manually
        packSize: med.packSize,
        batchNumber: batch?.batchNumber || "",
        expiryDate: batch?.expiryDate
          ? (entryMode || editEntryMode
              ? formatExpiryInMMYY(batch.expiryDate, batch?.manufacturingDate)
              : formatExpiryInMonths(batch.expiryDate, batch?.manufacturingDate))
          : "",
        quantity: 1,
        caseLot: med.caseLot,
        mrp: batch?.mrp || med.mrp,
        purchasePrice: purchasePrice,
        gstRate: gstRate,
        gstAmount: Number(gstAmount.toFixed(2)),
        totalPrice: Number(totalPrice.toFixed(2)),
        deliveryDate: "",
        itemCode: "",
        manufacturingDate: "",
        isFromSearch: true,
      };

      setMedicines((prev) => [selectData, ...prev]);
      setMedicineErrors((prev) => [{} as MedicineInfoError, ...prev]);
      setSearchMedicine("");
      setShowProductDropdown(false);
    };

    /* ---------- Add Medicine ---------- */
    const handleAddNewMedicine = () => {
      const newMed: MedicineInfo = {
        productId: "",
        name: "",
        composition: "",
        specification: "",
        category: "",
        hsnCode: "",
        packSize: "",
        batchNumber: "",
        expiryDate: "",
        quantity: 1,
        caseLot: 1,
        mrp: 0,
        purchasePrice: 0,
        gstRate: 5,
        gstAmount: 0,
        totalPrice: 0,
        deliveryDate: "",
        itemCode: "",
        manufacturingDate: "",
        isFromSearch: false,
      };
      setMedicines((prev) => [newMed, ...prev]);
      setMedicineErrors((prev) => [{} as MedicineInfoError, ...prev]);
    };

    /* ---------- Remove Medicine ---------- */
    const handleRemoveMedicine = (index: number) => {
      setMedicines((prev) => prev.filter((_, i) => i !== index));
      setMedicineErrors((prev) => prev.filter((_, i) => i !== index));
    };

    /* ---------- Reset Medicine Form ---------- */
    const hanldeResetMedicineForm = (index: number) => {
      const resetData: MedicineInfo = {
        productId: "",
        name: "",
        composition: "",
        specification: "",
        category: "",
        hsnCode: "",
        packSize: "",
        caseLot: "",
        batchNumber: "",
        expiryDate: "",
        mrp: 0,
        quantity: 1,
        purchasePrice: 0,
        gstRate: 0,
        gstAmount: 0,
        totalPrice: 0,
        deliveryDate: "",
        itemCode: "",
        manufacturingDate: "",
      };

      setMedicines((prev) => prev.map((m, i) => (i === index ? resetData : m)));
      setMedicineErrors((prev) =>
        prev.map((err, i) => (i === index ? {} : err)),
      );
    };

    /* ---------- Add Duplicate Medicine ---------- */
    const handleAddDuplicateMedicine = (index: number) => {
      if (medicines.length >= 20) return;
      const duplicate = { ...medicines[index] };
      setMedicines((prev) => {
        const updated = [...prev];
        updated.splice(index + 1, 0, duplicate);
        return updated;
      });
      setMedicineErrors((prev) => {
        const updated = [...prev];
        updated.splice(index + 1, 0);
        return updated;
      });
    };

    /* ---------- Handle Change ---------- */
    const handleChange = <K extends keyof MedicineInfo>(
      index: number,
      field: K,
      rawValue: MedicineInfo[K],
    ) => {
      const updated = [...medicines];
      const current = { ...updated[index] };

      let value: MedicineInfo[K] = rawValue;

      // Auto-format month/year fields
      if (field === "manufacturingDate") {
        value = autoFormatMonthYear(rawValue as string) as MedicineInfo[K];
      }

      if (field === "expiryDate") {
        if (entryMode || editEntryMode) {
          value = autoFormatMonthYear(rawValue as string) as MedicineInfo[K];
        } else {
          const digits = typeof rawValue === "string" ? rawValue.replace(/\D/g, "").slice(0, 3) : rawValue;
          value = (digits ? `${digits} Months` : "") as MedicineInfo[K];
        }
      }

      if (["mrp", "purchasePrice", "gstRate"].includes(field as string)) {
        if (rawValue === "" || rawValue === null || rawValue === undefined) {
          value = "" as MedicineInfo[K];
        } else if (typeof rawValue === "string") {
          if (/^\d*\.?\d*$/.test(rawValue)) {
            value = rawValue as MedicineInfo[K];
          } else {
            return;
          }
        } else {
          value = rawValue;
        }
      } else if (["quantity", "caseLot"].includes(field as string)) {
        if (rawValue === "" || rawValue === null || rawValue === undefined) {
          value = "" as MedicineInfo[K];
        } else {
          const numValue = Number(rawValue);
          value = (isNaN(numValue) ? "" : numValue) as MedicineInfo[K];
        }
      }

      current[field] = value;

      if (field === "gstRate" || field === "purchasePrice") {
        const gstRate = Number(current.gstRate) || 0;
        const purchasePrice = Number(current.purchasePrice) || 0;
        const gstAmount = (purchasePrice * gstRate) / 100;
        const totalPrice = purchasePrice + gstAmount;
        current.gstAmount = Number(gstAmount.toFixed(2));
        current.totalPrice = Number(totalPrice.toFixed(2));
      }

      updated[index] = current;
      setMedicines(updated);

      const errors = [...medicineErrors];
      if (errors[index]) {
        delete errors[index][field as string];
      }
      setMedicineErrors(errors);
    };

    /* ---------- Handle Blur ---------- */
    const handleBlur = <K extends keyof MedicineInfo>(
      index: number,
      field: K,
      rawValue: MedicineInfo[K],
    ) => {
      let finalRawValue = rawValue;

      // Format expiryDate in entry mode as MM/YY, or in PO mode as "X Months"
      if (field === "expiryDate") {
        if (entryMode || editEntryMode) {
          if (typeof rawValue === "string") {
            finalRawValue = autoFormatMonthYear(rawValue) as MedicineInfo[K];
            const updated = [...medicines];
            updated[index] = { ...updated[index], expiryDate: finalRawValue as string };
            setMedicines(updated);
          }
        } else {
          if (typeof rawValue === "string") {
            const digits = rawValue.replace(/\D/g, "").slice(0, 3);
            finalRawValue = (digits ? `${digits} Months` : "") as MedicineInfo[K];
            const updated = [...medicines];
            updated[index] = { ...updated[index], expiryDate: finalRawValue as string };
            setMedicines(updated);
          }
        }
      }

      if (field === "manufacturingDate") {
        if (typeof rawValue === "string") {
          finalRawValue = autoFormatMonthYear(rawValue) as MedicineInfo[K];
          const updated = [...medicines];
          updated[index] = { ...updated[index], manufacturingDate: finalRawValue as string };
          setMedicines(updated);
        }
      }

      if (["mrp", "purchasePrice", "gstRate"].includes(field as string)) {
        if (typeof finalRawValue === "string" && finalRawValue.trim() !== "") {
          const num = Number(finalRawValue);
          if (!isNaN(num)) {
            const updated = [...medicines];
            updated[index] = { ...updated[index], [field]: num };
            setMedicines(updated);
          }
        }
      }

      const value = (
        ["mrp", "purchasePrice", "gstRate"].includes(field as string)
          ? (finalRawValue === "" || finalRawValue === null || finalRawValue === undefined ? "" : Number(finalRawValue))
          : finalRawValue
      ) as MedicineInfo[K];
      const errorMsg = validateField(field, value);
      const errors = [...medicineErrors];
      errors[index] = { ...errors[index], [field]: errorMsg };
      setMedicineErrors(errors);
    };

    /* ---------- Field Validation ---------- */
    const validateField = <K extends keyof MedicineInfo>(
      field: K,
      value: MedicineInfo[K],
    ): string => {
      switch (field) {
        case "name":
          if (typeof value !== "string" || !value.trim()) {
            return "Product name is required";
          } else if (value.trim().length < 3) {
            return "Product name must be at least 3 characters";
          } else if (value.trim().length > 100) {
            return "Product name must not exceed 100 characters";
          }
          return "";
        case "category":
          if (typeof value === "string" && value.trim()) {
            if (value.trim().length < 3) {
              return "Category must be at least 3 characters";
            } else if (value.trim().length > 50) {
              return "Category must not exceed 50 characters";
            }
          }
          return "";
        case "hsnCode":
          return "";
        case "packSize":
          if (typeof value !== "string" || !value.trim()) {
            return "Pack Size is required";
          } else if (value.trim().length < 2) {
            return "Pack Size must be at least 2 characters";
          } else if (value.trim().length > 50) {
            return "Pack Size must not exceed 50 characters";
          }
          return "";
        case "quantity":
          const qtyNum: number =
            typeof value === "string" ? Number(value) : (value as number);
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            isNaN(qtyNum)
          ) {
            return "Quantity is required";
          } else if (qtyNum < 1) {
            return "Quantity must be at least 1";
          } else if (qtyNum > 100000) {
            return "Quantity must not exceed 100,000";
          }
          return "";
        case "mrp":
          const mrpNum: number =
            typeof value === "string" ? Number(value) : (value as number);
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            isNaN(mrpNum)
          ) {
            return "MRP is required";
          } else if (mrpNum <= 0) {
            return "MRP must be greater than 0";
          } else if (mrpNum > 100000) {
            return "MRP must not exceed ₹1,00,000";
          }
          return "";
        case "purchasePrice":
          const priceNum: number =
            typeof value === "string" ? Number(value) : (value as number);
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            isNaN(priceNum)
          ) {
            return "Purchase Price is required";
          } else if (priceNum <= 0) {
            return "Purchase Price must be greater than 0";
          } else if (priceNum > 100000) {
            return "Purchase Price must not exceed ₹1,00,000";
          }
          return "";
        case "gstRate":
          if (value === "" || value === null || value === undefined) {
            return ""; // GST Rate is optional
          }
          const gstNum: number =
            typeof value === "string" ? Number(value) : (value as number);
          if (isNaN(gstNum)) {
            return "GST Rate must be a valid number";
          } else if (gstNum < 0) {
            return "GST Rate cannot be negative";
          } else if (gstNum > 100) {
            return "GST Rate cannot exceed 100%";
          }
          return "";
        case "expiryDate":
          if (entryMode) {
            if (!value || !value.toString().trim()) {
              return "Expiry is required";
            }
            if (!isValidMonthYear(value.toString())) {
              return "Format: MM/YY";
            }
          } else {
            if (value && typeof value === "string") {
              const match = value.match(/^(\d+)/);
              if (match && parseInt(match[1], 10) === 0) {
                return "Must be greater than 0";
              }
            }
          }
          return "";
        default:
          return "";
      }
    };

    /* ------- Expose validate() ------- */
    useImperativeHandle(ref, () => ({
      validate: () => {
        let valid = true;
        const newErrors: MedicineInfoError[] = [];
        let firstInvalidKey: string | null = null;
        let errorSummary: string[] = [];

        medicines.forEach((med, index) => {
          const errors: Partial<MedicineInfoError> = {};

          // Validate name
          if (!med.name || !med.name.trim()) {
            errors.name = "Product name is required";
            errorSummary.push(`Row ${index + 1}: Product name is required`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-name`;
          }

          // Validate category (Relaxed)
          if (med.category && med.category.trim()) {
            if (med.category.trim().length < 2) {
              errors.category = "Category must be at least 2 characters";
              errorSummary.push(
                `Row ${index + 1}: Category too short (${med.category})`,
              );
              if (!firstInvalidKey) firstInvalidKey = `${index}-category`;
            } else if (med.category.trim().length > 50) {
              errors.category = "Category must not exceed 50 characters";
              errorSummary.push(`Row ${index + 1}: Category too long`);
              if (!firstInvalidKey) firstInvalidKey = `${index}-category`;
            }
          }

          // Validate hsnCode
          if (med.hsnCode && med.hsnCode.trim().length > 20) {
            errors.hsnCode = "HSN Code too long";
            errorSummary.push(`Row ${index + 1}: HSN Code too long`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-hsnCode`;
          }

          // Validate packSize (Relaxed)
          if (!med.packSize || !med.packSize.trim()) {
            errors.packSize = "Pack Size is required";
            errorSummary.push(`Row ${index + 1}: Pack Size is required`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-packSize`;
          } else if (med.packSize.trim().length < 1) {
            errors.packSize = "Pack Size must be at least 1 character";
            errorSummary.push(`Row ${index + 1}: Pack Size too short`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-packSize`;
          }

          // Validate quantity
          const qtyNum =
            typeof med.quantity === "string"
              ? Number(med.quantity)
              : Number(med.quantity);
          if (
            med.quantity === "" ||
            med.quantity === null ||
            med.quantity === undefined ||
            isNaN(qtyNum)
          ) {
            errors.quantity = "Quantity is required";
            errorSummary.push(`Row ${index + 1}: Quantity is required`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-quantity`;
          } else if (!entryMode && qtyNum < 1) {
            errors.quantity = "Quantity must be at least 1";
            errorSummary.push(`Row ${index + 1}: Quantity must be at least 1`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-quantity`;
          } else if (entryMode && qtyNum < 0) {
            errors.quantity = "Quantity cannot be negative";
            errorSummary.push(`Row ${index + 1}: Negative Quantity`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-quantity`;
          }

          // Validate MRP
          const mrpNum =
            typeof med.mrp === "string" ? Number(med.mrp) : med.mrp;
          if (
            med.mrp === "" ||
            med.mrp === null ||
            med.mrp === undefined ||
            isNaN(mrpNum) ||
            mrpNum <= 0
          ) {
            errors.mrp = "MRP must be > 0";
            errorSummary.push(`Row ${index + 1}: Invalid MRP (${med.mrp})`);
            if (!firstInvalidKey) firstInvalidKey = `${index}-mrp`;
          }

          // Validate purchasePrice
          const priceNum =
            typeof med.purchasePrice === "string"
              ? Number(med.purchasePrice)
              : med.purchasePrice;
          if (
            med.purchasePrice === "" ||
            med.purchasePrice === null ||
            med.purchasePrice === undefined ||
            isNaN(priceNum) ||
            priceNum <= 0
          ) {
            errors.purchasePrice = "Purchase Price must be > 0";
            errorSummary.push(
              `Row ${index + 1}: Invalid Purchase Price (${med.purchasePrice})`,
            );
            if (!firstInvalidKey) firstInvalidKey = `${index}-purchasePrice`;
          }

          // Validate entry mode fields
          if (entryMode) {
            if (!med.batchNumber || !med.batchNumber.toString().trim()) {
              errors.batchNumber = "Batch Number is required";
              errorSummary.push(`Row ${index + 1}: Batch Number is required`);
              if (!firstInvalidKey) firstInvalidKey = `${index}-batchNumber`;
            }
            // Expiry date in MM/YY is required in entry mode
            if (!med.expiryDate || !med.expiryDate.toString().trim()) {
              errors.expiryDate = "Expiry is required";
              errorSummary.push(`Row ${index + 1}: Expiry is required`);
              if (!firstInvalidKey) firstInvalidKey = `${index}-expiryDate`;
            } else if (!isValidMonthYear(med.expiryDate.toString())) {
              errors.expiryDate = "Format: MM/YY";
              errorSummary.push(`Row ${index + 1}: Invalid Expiry format (use MM/YY)`);
              if (!firstInvalidKey) firstInvalidKey = `${index}-expiryDate`;
            }

            // Validate Mfg Date if present
            if (
              med.manufacturingDate &&
              med.manufacturingDate.toString().trim()
            ) {
              if (!isValidMonthYear(med.manufacturingDate.toString())) {
                errors.manufacturingDate = "Format: MM/YY";
                errorSummary.push(
                  `Row ${index + 1}: Invalid Mfg Date format (use MM/YY)`,
                );
                if (!firstInvalidKey)
                  firstInvalidKey = `${index}-manufacturingDate`;
              }
            }
          } else {
            // Normal / Edit Purchase Invoice mode: shelf-life is specified in months (e.g., "12 Months", "24 Months")
          }

          newErrors.push(errors as MedicineInfoError);
        });

        setMedicineErrors(newErrors);

        const hasError = newErrors.some((err) => Object.keys(err).length > 0);
        if (hasError) {
          valid = false;
          // Show Detailed Error Alert
          Swal.fire({
            title: "Validation Error",
            html: `<div style="text-align: left; max-height: 300px; overflow-y: auto;">
                    <p>Please fix the following errors:</p>
                    <ul style="list-style-type: disc; padding-left: 20px; color: #dc2626; margin-top: 10px;">
                        ${errorSummary
                          .slice(0, 10)
                          .map((e) => `<li>${e}</li>`)
                          .join("")}
                        ${errorSummary.length > 10 ? `<li>...and ${errorSummary.length - 10} more</li>` : ""}
                    </ul>
                   </div>`,
            icon: "error",
          });

          requestAnimationFrame(() => {
            if (firstInvalidKey) {
              const el = inputRefs.current[firstInvalidKey];
              el?.focus();
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          });
          return valid;
        }

        // ... Duplicate check (rest of function) ... check duplicateEntries ...
        // Duplicate Check - Only for Purchase Invoice Creation (not Entry Mode)
        if (!entryMode) {
          const duplicatesMap: Record<string, number[]> = {};
          medicines.forEach((med, index) => {
            const key = `${med.name.trim().toLowerCase()}-${med.packSize
              .trim()
              .toLowerCase()}`;
            duplicatesMap[key] = [...(duplicatesMap[key] || []), index + 1];
          });

          const duplicateEntries = Object.entries(duplicatesMap).filter(
            ([, indexes]) => indexes.length > 1,
          );

          if (duplicateEntries.length > 0) {
            valid = false;
            let htmlMessage = `<ul style="text-align: left;list-style-type: square;padding-left: 25px;line-height: 1.6;color: #333;">`;
            duplicateEntries.forEach(([key, indexes]) => {
              const [name, packSize] = key.split("-");
              htmlMessage += `<li>Product: <b style="color:#d63384;">${name}</b> with Pack Size: <b style="color:#0d6efd;">${packSize}</b> appears in Products - ${indexes.join(
                ", ",
              )}</li>`;
            });
            htmlMessage += "</ul>";
            Swal.fire({
              title: "Duplicate medicines found",
              html: htmlMessage,
              icon: "warning",
            });
          }
        }

        return valid;
      },
    }));

    const colorMap: Record<string, string> = {
      indigo:
        "text-indigo-500 hover:text-indigo-600 bg-indigo-200 text-indigo-700",
      green: "text-green-500 hover:text-green-600 bg-green-200 text-green-700",
      red: "text-red-500 hover:text-red-600 bg-red-200 text-red-700",
    };

    /* ------- Render ------- */
    return (
      <div className="w-full">
        {/* Sticky Part */}
        <div className="w-full p-3 sticky top-16 bg-gray-50 dark:bg-slate-900 z-10 border-b border-gray-200 dark:border-gray-700 shadow-sm">
          {!entryMode && !editEntryMode && purchaseStatus !== "COMPLETED" && (
            <>
              {/* Medicine Search Details*/}
              <div className="flex gap-2 flex-col w-full mb-3">
                {/* Search Section */}
                <div className="w-full flex flex-col sm:flex-row gap-2">
                  {/* Combobox */}
                  <div className="relative flex-1 min-w-0" ref={productDropdownRef}>
                    <div className="flex gap-2 items-center w-full border text-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 px-3 py-1.5 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 transition-all duration-200 border-slate-200 dark:border-neutral-700">
                      {/* Search Icon */}
                      <IoSearch
                        className="dark:text-white/90 text-gray-800"
                        size={16}
                      />
                      {/* Search Input */}
                      <input
                        type="text"
                        className="w-full text-sm focus:outline-none dark:text-slate-300 bg-transparent"
                        placeholder="Search or select product..."
                        value={searchMedicine}
                        onChange={(e) => setSearchMedicine(e.target.value)}
                        onFocus={() => {
                          setShowProductDropdown(true);
                          fetchAllProducts();
                        }}
                      />
                      {/* Search Loading */}
                      <div className="w-4 h-4">
                        {searchMedicineLoading && <Spinner />}
                      </div>
                    </div>

                    {/* Dropdown List */}
                    {showProductDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 max-h-96 overflow-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
                        {medicineDetails.length > 0 ? (
                          <div className="flex flex-col">
                            {medicineDetails.map((med) => (
                              <div
                                key={med?._id}
                                onClick={() => handleSelectMedicine(med)}
                                className="group cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-b-0 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 px-4 py-3 transition-all duration-200"
                              >
                                {/* Header: Medicine name + Generic */}
                                <div className="flex justify-between items-center">
                                  <div className="flex flex-col flex-1">
                                    <div className="flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-indigo-500 dark:text-indigo-400">
                                      <MdLocalPharmacy
                                        className="text-indigo-500 dark:text-indigo-400 flex-shrink-0"
                                        size={18}
                                      />
                                      <span>{med.name}</span>
                                    </div>
                                    {med.composition && (
                                      <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                                        <span className="font-semibold whitespace-nowrap">
                                          Composition:
                                        </span>
                                        <span
                                          className="break-words line-clamp-1"
                                          title={med.composition}
                                        >
                                          {med.composition}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  {med.category && (
                                    <span className="text-[11px] sm:text-xs font-medium bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md flex-shrink-0 ml-2">
                                      {med.category}
                                    </span>
                                  )}
                                </div>

                                {/* Info grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-700 dark:text-gray-300">
                                  <p>
                                    <span className="font-semibold">Pack:</span>{" "}
                                    {med.packSize || "-"}
                                  </p>
                                  <p>
                                    <span className="font-semibold">
                                      Stock:
                                    </span>{" "}
                                    <span className="font-bold text-gray-900 dark:text-white">
                                      {med.quantity}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="w-full p-4 text-center text-sm text-red-700 dark:text-red-400 flex justify-center items-center gap-2">
                            <IoMdSad size={20} />{" "}
                            {medicineDetailsError || "No products found"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white rounded-md flex items-center justify-center gap-1.5 text-sm w-full sm:w-auto px-4 py-1.5 shadow-sm transition-colors duration-200 shrink-0 cursor-pointer"
                    onClick={handleAddNewMedicine}
                  >
                    <IoMdAdd size={16} /> Add Product
                  </button>
                </div>
              </div>

              {/* Note */}
              <div className="w-full p-3 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 dark:border-amber-600 rounded-md shadow-sm">
                <p className="font-medium text-sm text-amber-800 dark:text-amber-300">
                  Note: Each product entry must have a unique name and pack
                  size. Duplicates are not allowed.
                </p>
              </div>
            </>
          )}
          {(entryMode || editEntryMode) && (
            <div className="w-full p-3 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 dark:border-blue-600 rounded-md shadow-sm">
              <p className="font-medium text-sm text-blue-800 dark:text-blue-300">
                Purchase Entry Mode: You can only update HSN Code, Batch Number,
                and Expiry Date for existing products.
              </p>
            </div>
          )}
        </div>

        {/* Medicine List */}
        {medicines.length === 0 ? (
          <div className="m-3">
            <p className="font-semibold text-sm text-red-500">
              * Please add at least one product
            </p>
          </div>
        ) : (
          <div className="w-full flex flex-col lg:flex-row items-start gap-4 px-2 sm:px-3">
            {/* Medicine List */}
            <div className="w-full lg:w-3/4 flex flex-col gap-3 max-h-screen overflow-auto hover-scroll">
              {medicines.map((med, index) => (
                <div
                  key={index}
                  className="w-full border border-slate-200 dark:border-neutral-700 rounded-md bg-white dark:bg-gray-950 flex flex-col gap-3"
                >
                  <div className="w-full bg-brand-600 dark:bg-slate-800/95 px-4 h-[50px] rounded-t-xl text-white flex gap-4 justify-between items-center shadow-2xs border-b border-brand-700/50 dark:border-slate-700/80">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 text-xs font-extrabold rounded-md bg-white/20 text-white border border-white/30">
                        #{medicines.length - index}
                      </span>
                      <span className="text-sm font-bold tracking-wide">
                        {med.name && med.name.trim() !== "" ? med.name : `Product - ${medicines.length - index}`}
                      </span>
                    </div>

                    {/* Buttons Section */}
                    <div className="flex items-center gap-2">
                      {!entryMode && !editEntryMode
                        ? purchaseStatus !== "COMPLETED" &&
                          [
                            {
                              icon: IoDuplicate,
                              color: "indigo",
                              label: "Add Duplicate",
                              action: handleAddDuplicateMedicine,
                            },
                            {
                              icon: RiResetLeftFill,
                              color: "green",
                              label: "Reset Form",
                              action: hanldeResetMedicineForm,
                            },
                            {
                              icon: MdDelete,
                              color: "red",
                              label: "Delete",
                              action: handleRemoveMedicine,
                            },
                          ].map(({ icon: Icon, color, label, action }, i) => (
                            <div
                              key={i}
                              className="relative flex items-center group"
                            >
                              <Icon
                                size={18}
                                className={`${
                                  colorMap[color]
                                } transition bg-white dark:bg-gray-100 rounded-md w-7 h-7 p-1 shadow-sm hover:shadow ${
                                  loading
                                    ? "cursor-not-allowed opacity-60"
                                    : "cursor-pointer opacity-100"
                                }`}
                                onClick={() => !loading && action(index)}
                              />
                              <span
                                className={`absolute top-full mt-2 left-1/2 -translate-x-1/2 shadow rounded px-2 py-1 opacity-0 pointer-events-none transition-all duration-200 group-hover:opacity-100 font-semibold text-center text-sm select-none w-max min-w-[50px] max-w-[120px] ${colorMap[color]}`}
                              >
                                {label}
                              </span>
                            </div>
                          ))
                        : // Entry Mode Actions (Split Batch & Delete)
                          (entryMode || editEntryMode) && (
                            <div className="flex gap-2">
                              <div className="relative flex items-center group">
                                <IoDuplicate
                                  size={18}
                                  className={`text-orange-500 hover:text-orange-600 bg-orange-100 hover:bg-orange-200 transition rounded-md w-7 h-7 p-1 shadow-sm hover:shadow cursor-pointer`}
                                  onClick={() => {
                                    // Split Batch Logic: Duplicate current row but clear batch details
                                    const duplicate = {
                                      ...medicines[index],
                                      batchNumber: "",
                                      expiryDate: "",
                                      quantity: 1,
                                    };
                                    setMedicines((prev) => {
                                      const updated = [...prev];
                                      updated.splice(index + 1, 0, duplicate);
                                      return updated;
                                    });
                                    setMedicineErrors((prev) => {
                                      const updated = [...prev];
                                      updated.splice(index + 1, 0);
                                      return updated;
                                    });
                                  }}
                                />
                                <span
                                  className={`absolute top-full mt-2 left-1/2 -translate-x-1/2 shadow rounded px-2 py-1 opacity-0 pointer-events-none transition-all duration-200 group-hover:opacity-100 font-semibold text-center text-sm select-none w-max text-orange-700 bg-orange-100`}
                                >
                                  Split Batch
                                </span>
                              </div>

                              <div className="relative flex items-center group">
                                <MdDelete
                                  size={18}
                                  className={`text-red-500 hover:text-red-600 bg-red-100 hover:bg-red-200 transition rounded-md w-7 h-7 p-1 shadow-sm hover:shadow cursor-pointer`}
                                  onClick={() => handleRemoveMedicine(index)}
                                />
                                <span
                                  className={`absolute top-full mt-2 left-1/2 -translate-x-1/2 shadow rounded px-2 py-1 opacity-0 pointer-events-none transition-all duration-200 group-hover:opacity-100 font-semibold text-center text-sm select-none w-max text-red-700 bg-red-100`}
                                >
                                  Delete
                                </span>
                              </div>
                            </div>
                          )}
                    </div>
                  </div>

                  {/* Medicine Form Section */}
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 px-3 pb-3">
                    {medicineFields
                      .filter((field) => {
                        // Hide these fields in normal/edit mode, show only in entry mode
                        const batchFields = [
                          "hsnCode",
                          "batchNumber",
                          "itemCode",
                          "manufacturingDate",
                        ];
                        if (!entryMode && !editEntryMode && batchFields.includes(field.name)) {
                          return false;
                        }
                        return true;
                      })
                      .map((field) => (
                        <div
                          key={field.name}
                          className={`${
                            field.name === "name" ||
                            field.name === "composition"
                              ? "col-span-full"
                              : ""
                          }`}
                        >
                          <Label
                            required={
                              field.required &&
                              !(
                                med.isFromSearch &&
                                [
                                  "name",
                                  "composition",
                                  "category",
                                  "packSize",
                                ].includes(field.name)
                              )
                            }
                          >
                            {field.label}
                          </Label>
                          {field.name === "composition" ? (
                            <Textarea
                              ref={(el: any) => {
                                inputRefs.current[`${index}-${field.name}`] =
                                  el;
                              }}
                              placeholder={field.placeholder}
                              maxLength={255}
                              readOnly={
                                med.isFromSearch &&
                                [
                                  "name",
                                  "composition",
                                  "category",
                                  "packSize",
                                ].includes(field.name)
                              }
                              className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${med.isFromSearch && ["name", "composition", "category", "packSize"].includes(field.name) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} h-20 ${
                                medicineErrors[index]?.[field.name]
                                  ? "border-red-500 focus:ring-red-500"
                                  : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500"
                              }`}
                              value={
                                med[
                                  field.name as keyof MedicineInfo
                                ]?.toString() ?? ""
                              }
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  field.name as keyof MedicineInfo,
                                  e.target.value,
                                )
                              }
                              onBlur={(e) =>
                                handleBlur(
                                  index,
                                  field.name as keyof MedicineInfo,
                                  e.target.value,
                                )
                              }
                              hint={medicineErrors[index]?.[field.name]}
                              error={Boolean(
                                medicineErrors[index]?.[field.name],
                              )}
                            />
                          ) : field.type === "select" ? (
                            <Select
                                ref={(el: any) => {
                                  inputRefs.current[`${index}-${field.name}`] =
                                    el;
                                }}
                                options={(() => {
                                  const baseOpts = field.options || [];
                                  const currentVal = med[field.name as keyof MedicineInfo]?.toString() ?? "";
                                  if (currentVal && !baseOpts.includes(currentVal)) {
                                    return [currentVal, ...baseOpts].map((opt) => ({
                                      value: opt,
                                      label: opt,
                                    }));
                                  }
                                  return baseOpts.map((opt) => ({
                                    value: opt,
                                    label: opt,
                                  }));
                                })()}
                                placeholder={field.placeholder}
                                disabled={
                                  med.isFromSearch &&
                                  ["category"].includes(field.name)
                                }
                                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${med.isFromSearch && ["name", "composition", "category", "packSize"].includes(field.name) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} ${
                                  medicineErrors[index]?.[field.name]
                                    ? "border-red-500 focus:ring-red-500"
                                    : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500"
                                }`}
                                value={
                                  med[
                                    field.name as keyof MedicineInfo
                                  ]?.toString() ?? ""
                                }
                                onChange={(e) =>
                                  handleChange(
                                    index,
                                    field.name as keyof MedicineInfo,
                                    e.target.value,
                                  )
                                }
                                onBlur={(e) =>
                                  handleBlur(
                                    index,
                                    field.name as keyof MedicineInfo,
                                    e.target.value,
                                  )
                                }
                                hint={medicineErrors[index]?.[field.name]}
                                error={Boolean(
                                  medicineErrors[index]?.[field.name],
                                )}
                              />
                          ) : (
                            <div className="flex flex-col">
                              <Input
                                ref={(el: any) => {
                                  inputRefs.current[`${index}-${field.name}`] =
                                    el;
                                }}
                                suffix={
                                  field.name === "expiryDate" && !entryMode && !editEntryMode
                                    ? "Months"
                                    : undefined
                                }
                                inputMode={
                                  field.name === "expiryDate" && !entryMode && !editEntryMode
                                    ? "numeric"
                                    : undefined
                                }
                                pattern={
                                  field.name === "expiryDate" && !entryMode && !editEntryMode
                                    ? "[0-9]*"
                                    : undefined
                                }
                                type={field.type}
                              placeholder={field.placeholder}
                              maxLength={
                                field.name === "name"
                                  ? 100
                                  : field.name === "category"
                                    ? 50
                                    : field.name === "packSize"
                                      ? 50
                                      : field.name === "batchNumber"
                                        ? 50
                                        : field.name === "expiryDate" && (entryMode || editEntryMode)
                                          ? 5
                                          : field.name === "expiryDate" && !entryMode && !editEntryMode
                                            ? 3
                                            : field.name === "manufacturingDate"
                                              ? 5
                                              : undefined
                              }
                              min={
                                field.name === "quantity"
                                  ? "1"
                                  : field.name === "mrp" ||
                                      field.name === "purchasePrice"
                                    ? "0.01"
                                    : field.name === "gstRate"
                                      ? "0"
                                      : undefined
                              }
                              max={
                                field.name === "gstRate"
                                  ? "100"
                                  : field.name === "quantity"
                                    ? "100000"
                                    : field.name === "mrp" ||
                                        field.name === "purchasePrice"
                                      ? "100000"
                                      : undefined
                              }
                              step={
                                field.name === "mrp" ||
                                field.name === "purchasePrice" ||
                                field.name === "gstRate"
                                  ? "any"
                                  : undefined
                              }
                              readOnly={
                                (entryMode &&
                                  editEntryMode &&
                                  [
                                    "mrp",
                                    "purchasePrice",
                                    "gstRate",
                                    "gstPercent",
                                  ].includes(field.name)) ||
                                (entryMode &&
                                  ![
                                    "hsnCode",
                                    "batchNumber",
                                    "expiryDate",
                                    "itemCode",
                                    "manufacturingDate",
                                    "caseLot",
                                  ].includes(field.name)) ||
                                (!entryMode &&
                                  med.isFromSearch &&
                                  [
                                    "name",
                                    "composition",
                                    "category",
                                    "packSize",
                                  ].includes(field.name)) ||
                                (!entryMode && ["hsnCode", "batchNumber", "itemCode", "manufacturingDate"].includes(field.name)) ||
                                (!entryMode && purchaseStatus === "COMPLETED")
                              }
                              disabled={
                                (entryMode &&
                                  editEntryMode &&
                                  [
                                    "mrp",
                                    "purchasePrice",
                                    "gstRate",
                                    "gstPercent",
                                  ].includes(field.name)) ||
                                (entryMode &&
                                  ![
                                    "hsnCode",
                                    "batchNumber",
                                    "expiryDate",
                                    "itemCode",
                                    "manufacturingDate",
                                    "caseLot",
                                  ].includes(field.name)) ||
                                (!entryMode && ["hsnCode", "batchNumber", "itemCode", "manufacturingDate"].includes(field.name)) ||
                                (!entryMode && purchaseStatus === "COMPLETED")
                              }
                              className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${
                                (entryMode &&
                                  editEntryMode &&
                                  [
                                    "mrp",
                                    "purchasePrice",
                                    "gstRate",
                                    "gstPercent",
                                  ].includes(field.name)) ||
                                (entryMode &&
                                  ![
                                    "hsnCode",
                                    "batchNumber",
                                    "expiryDate",
                                    "itemCode",
                                    "manufacturingDate",
                                    "caseLot",
                                  ].includes(field.name)) ||
                                (!entryMode &&
                                  med.isFromSearch &&
                                  [
                                    "name",
                                    "composition",
                                    "category",
                                    "packSize",
                                  ].includes(field.name)) ||
                                (!entryMode && ["hsnCode", "batchNumber", "itemCode", "manufacturingDate"].includes(field.name)) ||
                                (!entryMode && purchaseStatus === "COMPLETED")
                                  ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed"
                                  : "bg-white dark:bg-gray-950"
                              } ${
                                medicineErrors[index]?.[field.name]
                                  ? "border-red-500 focus:ring-red-500"
                                  : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500"
                              }`}
                              value={
                                field.name === "expiryDate" && !entryMode && !editEntryMode
                                  ? (med.expiryDate ? med.expiryDate.toString().replace(/\D/g, "") : "")
                                  : (med[field.name as keyof MedicineInfo]?.toString() ?? "")
                              }
                              onKeyDown={(e) => {
                                if (field.name === "expiryDate" && !entryMode && !editEntryMode) {
                                  if (
                                    !/^\d$/.test(e.key) &&
                                    !["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Enter"].includes(e.key) &&
                                    !e.ctrlKey &&
                                    !e.metaKey
                                  ) {
                                    e.preventDefault();
                                  }
                                }
                              }}
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  field.name as keyof MedicineInfo,
                                  e.target.value,
                                )
                              }
                              onBlur={(e) =>
                                handleBlur(
                                  index,
                                  field.name as keyof MedicineInfo,
                                  e.target.value,
                                )
                              }
                                                              hint={medicineErrors[index]?.[field.name]}
                                error={Boolean(
                                  medicineErrors[index]?.[field.name],
                                )}
                              />
                            </div>
                          )}
                        </div>
                      ))}

                    {/* Quantity control separately */}
                    <div className="">
                      <Label required>Quantity</Label>
                      <div className="flex items-center justify-between gap-2">
                        {/* Decrease button */}
                        <button
                          className={`px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-md transition-colors flex items-center justify-center shrink-0 ${
                            !entryMode && purchaseStatus === "COMPLETED"
                              ? "cursor-not-allowed opacity-50"
                              : "hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                          }`}
                          disabled={
                            !entryMode && purchaseStatus === "COMPLETED"
                          }
                          onClick={() =>
                            handleChange(
                              index,
                              "quantity",
                              Math.max(1, Number(med.quantity) - 1),
                            )
                          }
                        >
                          <IoMdRemove size={16} />
                        </button>

                        {/* Quantity input */}
                        <Input
                          ref={(el) => {
                            inputRefs.current[`${index}-quantity`] = el;
                          }}
                          type="number"
                              readOnly={
                            !entryMode && purchaseStatus === "COMPLETED"
                          }
                          disabled={
                            !entryMode && purchaseStatus === "COMPLETED"
                          }
                          className={`text-center px-2 py-1 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${
                            !entryMode && purchaseStatus === "COMPLETED"
                              ? "bg-gray-100 dark:bg-gray-800"
                              : ""
                          } ${
                            medicineErrors[index]?.quantity
                              ? "border-red-500 focus:ring-red-500"
                              : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                          }`}
                          value={med.quantity}
                          placeholder="Enter quantity"
                          min="1"
                          onChange={(e) => {
                            const value = e.target.value;

                            // Allow empty string for clearing
                            if (value === "") {
                              handleChange(index, "quantity", "");
                            } else {
                              const numValue = Number(value);
                              if (!Number.isNaN(numValue)) {
                                handleChange(index, "quantity", numValue);
                              }
                            }
                          }}
                          onBlur={(e) => {
                            const value = e.target.value;

                            // Allow empty for validation to catch it
                            if (value === "") {
                              handleBlur(index, "quantity", "");
                            } else {
                              const numValue = Number(value);
                              if (!Number.isNaN(numValue)) {
                                handleBlur(index, "quantity", numValue);
                              }
                            }
                          }}
                        />

                        {/* Increase button */}
                        <button
                          className={`px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-md transition-colors flex items-center justify-center shrink-0 ${
                            !entryMode && purchaseStatus === "COMPLETED"
                              ? "cursor-not-allowed opacity-50"
                              : "hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                          }`}
                          disabled={
                            !entryMode && purchaseStatus === "COMPLETED"
                          }
                          onClick={() =>
                            handleChange(
                              index,
                              "quantity",
                              Number(med.quantity) + 1,
                            )
                          }
                        >
                          <IoMdAdd size={16} />
                        </button>
                      </div>

                      {medicineErrors[index]?.quantity && (
                        <p className="text-red-500 mt-1.5 flex items-center gap-1 text-[13px] tracking-wide">
                          <GoInfo /> {medicineErrors[index]?.quantity}
                        </p>
                      )}

                      {/* Calculated Outer Cases Indicator */}
                      {Number(med.caseLot) > 1 && Number(med.quantity) > 0 && (() => {
                        const totalUnits = Number(med.quantity);
                        const caseLot = Number(med.caseLot);
                        const totalCases = Math.ceil(totalUnits / caseLot);

                        return (
                          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-1 text-right">
                            📦 {totalCases} {totalCases === 1 ? "Case" : "Cases"} ({totalUnits} Units @ {caseLot}/case)
                          </p>
                        );
                      })()}
                    </div>

                    {/* GST Breakdown - View Only */}
                    <div className="col-span-full flex flex-wrap items-center justify-between gap-3 px-3.5 py-1.5 rounded-md border border-slate-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/30 text-xs sm:text-sm">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                        GST Breakdown
                      </span>

                      <div className="flex items-center gap-4 flex-wrap">
                        {isIntra ? (
                          <>
                            <div className="flex items-center gap-1.5">
                              <span className="text-gray-500 dark:text-gray-400">
                                CGST ({Number(med.gstRate) / 2}%):
                              </span>
                              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                ₹{(
                                  Number(med.purchasePrice) *
                                  Number(med.quantity) *
                                  (Number(med.gstRate) / 2 / 100)
                                ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-gray-500 dark:text-gray-400">
                                SGST ({Number(med.gstRate) / 2}%):
                              </span>
                              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                ₹{(
                                  Number(med.purchasePrice) *
                                  Number(med.quantity) *
                                  (Number(med.gstRate) / 2 / 100)
                                ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="text-gray-500 dark:text-gray-400">
                              IGST ({Number(med.gstRate)}%):
                            </span>
                            <span className="font-semibold text-orange-600 dark:text-orange-400">
                              ₹{(
                                Number(med.purchasePrice) *
                                Number(med.quantity) *
                                (Number(med.gstRate) / 100)
                              ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 border-l border-slate-300 dark:border-slate-700 pl-3">
                          <span className="text-gray-500 dark:text-gray-400 font-medium">
                            Total GST:
                          </span>
                          <span className="font-semibold text-green-600 dark:text-green-400">
                            ₹{(
                              Number(med.gstAmount || 0) * Number(med.quantity || 1)
                            ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actual Price */}
                    <div className="col-span-full flex flex-wrap justify-between items-center w-full px-4 py-2 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/30 gap-2">
                      <span className="font-semibold text-sm text-blue-800 dark:text-blue-300">
                        Total Product Price :
                      </span>
                      <span className="font-bold text-base text-green-700 dark:text-green-300 break-all">
                        ₹{Number(
                          (
                            Number(med.quantity || 0) * Number(med.totalPrice || 0)
                          ).toFixed(2),
                        ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {entryMode && <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                <div className="mb-3 text-sm font-bold uppercase text-slate-700 dark:text-slate-200">Cylinder Charges</div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div><Label>HSN Code</Label><Input placeholder="Enter HSN Code" value={cylinderCharges.hsnCode} onChange={(e) => { cylinderChargesTouchedRef.current = true; setCylinderCharges((v) => ({ ...v, hsnCode: e.target.value })); }} /></div>
                  <div><Label>Rate</Label><Input type="number" min="0" step="any" placeholder="Enter Rate" value={cylinderCharges.rate} onChange={(e) => { cylinderChargesTouchedRef.current = true; setCylinderCharges((v) => ({ ...v, rate: e.target.value })); }} onBlur={() => { if (cylinderCharges.rate !== "" && !isNaN(Number(cylinderCharges.rate))) setCylinderCharges((v) => ({ ...v, rate: Number(v.rate) })); }} /></div>
                  <div><Label>GST (%)</Label><Input type="number" min="0" max="100" step="any" placeholder="Enter GST" value={cylinderCharges.gstRate} onChange={(e) => { cylinderChargesTouchedRef.current = true; setCylinderCharges((v) => ({ ...v, gstRate: e.target.value })); }} onBlur={() => { if (cylinderCharges.gstRate !== "" && !isNaN(Number(cylinderCharges.gstRate))) setCylinderCharges((v) => ({ ...v, gstRate: Number(v.gstRate) })); }} /></div>
                </div>
              </div>}
            </div>

            {/* Checkout */}
            <PurchaseCheckout
              setCheckout={setCheckout}
              medicines={medicines}
              cylinderCharges={entryMode ? {
                ...cylinderCharges,
                rate: Number(cylinderCharges.rate) || 0,
                gstRate: Number(cylinderCharges.gstRate) || 0,
              } : { hsnCode: "", gstRate: 0, rate: 0, gstAmount: 0, totalAmount: 0 }}
              paymentTerms={paymentTerms}
              onPaymentTermsChange={onPaymentTermsChange}
            />
          </div>
        )}
      </div>
    );
  },
);

PurchaseMedicine.displayName = "PurchaseMedicine";
export default PurchaseMedicine;
