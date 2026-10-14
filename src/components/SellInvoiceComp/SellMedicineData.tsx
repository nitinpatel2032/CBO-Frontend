import React, {
  useRef,
  useState,
  useImperativeHandle,
  useEffect,
} from "react";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";

/* ---------- Storage ---------- */
import { getCachedList, setCachedList } from "../../helper/sessionCache";

/* ---------- Icons ---------- */
import { IoMdAdd, IoMdRemove, IoMdSad } from "react-icons/io";
import { IoSearch } from "react-icons/io5";
import { MdLocalPharmacy } from "react-icons/md";
import { MdDelete } from "react-icons/md";
import { RiResetLeftFill } from "react-icons/ri";
import { IoDuplicate } from "react-icons/io5";

/* ---------- Components ---------- */
import SellCheckout from "./SellCheckout";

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
  _id?: string;
  batchId?: string;
  name: string;
  category?: string;
  composition?: string;
  packSize: string;
  strength?: string;
  form?: string;
  manufacturer?: string;
  batchNumber?: string;
  expiryDate?: string;
  quantity: number | string;
  mrp: number | string;
  purchasePrice: number | string;
  sellPrice: number | string;
  gstRate?: number | string;
  gstAmount?: number | string;
  totalPrice: number | string;
  hsn?: string;
  itemCode?: string;
  isFromSearch?: boolean;
  freeQuantity?: number | string;
}

interface MedicineInfoError {
  [key: string]: string;
}

interface MedicineSearchInfo extends MedicineInfo {
  _id: string;
  medicineCode: string;
}

interface CheckoutInfo {
  finalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentTerms: string;
  status: string;
}

/* ---------- Interfaces ---------- */
interface Props {
  loading: boolean;
  warehouseId: string; // Added prop
  onUpdate: (data: {
    medicine: MedicineInfo[];
    checkout: CheckoutInfo;
  }) => void;
  initialItems?: MedicineInfo[];
  initialPaymentTerms?: string;
  isIntra: boolean;
}

const formatExpiryDate = (dateString: string) => {
  if (!dateString) return "";
  // Handle "YYYY-MM"
  if (/^\d{4}-\d{2}$/.test(dateString)) {
    const [year, month] = dateString.split("-");
    return `${month}/${year}`;
  }
  // Handle "YYYY-MM-DD" or standard date
  try {
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString("en-GB", {
        month: "2-digit",
        year: "numeric",
      });
    }
  } catch (e) {
    // ignore
  }
  return dateString;
};

const SellMedicine = React.forwardRef(
  (
    {
      onUpdate,
      loading,
      initialItems,
      initialPaymentTerms,
      warehouseId,
      isIntra,
    }: Props,
    ref,
  ) => {
    const formatInitialItems = (items: MedicineInfo[]) => {
      return (items || []).map((item: any) => {
        const gstRate = Number(item.gstRate) || 0;
        const sellPrice = Number(item.sellPrice) || 0;
        const quantity = Number(item.quantity) || 0;
        const taxableAmount = sellPrice * quantity;
        const gstAmount = (taxableAmount * gstRate) / 100;
        const totalPrice = taxableAmount + gstAmount;

        return {
          ...item,
          hsn: item.hsn || item.hsnCode || "",
          itemCode: item.itemCode || "",
          expiryDate: item.expiryDate
            ? formatExpiryDate(item.expiryDate)
            : "",
          gstAmount: Number(gstAmount.toFixed(2)),
          totalPrice: Number(totalPrice.toFixed(2)),
        };
      });
    };

    /* ---------- States ---------- */
    const [medicines, setMedicines] = useState<MedicineInfo[]>(() =>
      formatInitialItems(initialItems || []),
    );
    const [medicineErrors, setMedicineErrors] = useState<MedicineInfoError[]>(
      [],
    );

    // Dynamic refs for all fields
    const inputRefs = useRef<
      Record<string, HTMLInputElement | HTMLTextAreaElement | null>
    >({});

    /* ---------- Update medicines when initialItems changes ---------- */
    useEffect(() => {
      if (initialItems && initialItems.length > 0) {
        setMedicines(formatInitialItems(initialItems));
      }
    }, [JSON.stringify(initialItems)]);

    const medicineFields = [
      {
        name: "name",
        label: "Product Name",
        type: "text",
        placeholder: "Enter product name",
        readOnly: true,
      },
      {
        name: "composition",
        label: "Composition",
        placeholder: "Enter composition",
        type: "text",
        readOnly: true,
      },
      {
        name: "category",
        label: "Category",
        placeholder: "Enter category name",
        type: "text",
        readOnly: true,
      },

      {
        name: "packSize",
        label: "Pack Size",
        placeholder: "Enter pack size",
        type: "text",
        readOnly: true,
      },
      {
        name: "batchNumber",
        label: "Batch No",
        placeholder: "Enter Batch",
        type: "text",
        readOnly: true,
      },
      {
        name: "expiryDate",
        label: "Expiry Date",
        placeholder: "MM/YYYY",
        type: "text",
        readOnly: true,
      },
      {
        name: "hsn",
        label: "HSN Code",
        placeholder: "HSN",
        type: "text",
        readOnly: true,
      },
      {
        name: "itemCode",
        label: "Item Code",
        placeholder: "Item Code",
        type: "text",
        readOnly: true,
      },
      {
        name: "mrp",
        label: "MRP",
        placeholder: "Enter price",
        type: "number",
        readOnly: true,
      },
      {
        name: "sellPrice",
        label: "Sell Price",
        placeholder: "Enter sell price",
        type: "number",
        required: true,
      },
      {
        name: "gstRate",
        label: "GST Rate (%)",
        placeholder: "Enter GST rate",
        type: "number",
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
      finalAmount: 0,
      paidAmount: 0,
      dueAmount: 0,
      paymentTerms: "",
      status: "completed",
    });

    useEffect(() => {
      onUpdate({ medicine: medicines, checkout });
    }, [medicines, checkout]);

    /* ---------- Auto-Enrich Missing HSN & Item Code from Warehouse Batches ---------- */
    useEffect(() => {
      const needsEnrichment = medicines.some((m) => !m.hsn || !m.itemCode);
      if (!needsEnrichment || !warehouseId) return;

      const enrichMissingCodes = async () => {
        try {
          const res = await axiosInstance.get(
            `${BACKEND_URL}/sells/search-products?query=&warehouseId=${warehouseId}`
          );
          const rawProducts = res.data?.data || [];
          if (!rawProducts.length) return;

          setMedicines((prev) =>
            prev.map((med) => {
              if (med.hsn && med.itemCode) return med;

              // Match product
              const matchedProd = rawProducts.find(
                (p: any) =>
                  (med._id && String(p._id) === String(med._id)) ||
                  (p.brandName && med.name && p.brandName.trim().toLowerCase() === med.name.trim().toLowerCase())
              );

              if (!matchedProd) return med;

              const matchedBatch = (matchedProd.batches || []).find(
                (b: any) =>
                  (med.batchId && String(b._id) === String(med.batchId)) ||
                  (b.batchNo && med.batchNumber && b.batchNo.trim().toLowerCase() === med.batchNumber.trim().toLowerCase()) ||
                  (b.batchNumber && med.batchNumber && b.batchNumber.trim().toLowerCase() === med.batchNumber.trim().toLowerCase())
              ) || (matchedProd.batches && matchedProd.batches[0]);

              const resolvedHsn = med.hsn || matchedBatch?.hsnCode || matchedProd.hsnCode || "";
              const resolvedItemCode = med.itemCode || matchedBatch?.itemCode || matchedProd.itemCode || "";

              if (resolvedHsn === med.hsn && resolvedItemCode === med.itemCode) return med;

              return {
                ...med,
                hsn: resolvedHsn,
                itemCode: resolvedItemCode,
              };
            })
          );
        } catch (e) {}
      };

      enrichMissingCodes();
    }, [medicines, warehouseId]);

    /* ---------- Lazy On-Demand Product Search (Only on focus/click/type) ---------- */
    const ensureProductsLoaded = async () => {
      if (allProducts.length > 0 || searchMedicineLoading) return;
      if (!warehouseId) {
        setAllProducts([]);
        setMedicineDetails([]);
        setMedicineDetailsError(
          "Please select a warehouse to search products",
        );
        return;
      }

      const cacheKey = `products_search_${warehouseId}`;
      const cached = getCachedList(cacheKey);
      if (cached) {
        setAllProducts(cached);
        setMedicineDetails(cached);
        setMedicineDetailsError(cached.length === 0 ? "No matching products found" : "");
        return;
      }

      setSearchMedicineLoading(true);
      try {
        const res = await axiosInstance.get(
          `${BACKEND_URL}/sells/search-products?query=&warehouseId=${warehouseId}`);

        const rawProducts = res.data.data || [];
        const products = rawProducts.map((item: any) => ({
          ...item,
          name: item.brandName,
          genericName: item.composition || "",
          gstRate: item.gstPercent,
          composition: item.composition || "",
          specification: item.specification,
          medicineCode: item.hsnCode,
        }));
        setCachedList(cacheKey, products);
        setAllProducts(products);
        setMedicineDetails(products);
        setMedicineDetailsError(products.length === 0 ? "No matching products found" : "");
      } catch (err: any) {
        setAllProducts([]);
        setMedicineDetails([]);
      } finally {
        setSearchMedicineLoading(false);
      }
    };

    /* ---------- Filter Products Locally ---------- */
    useEffect(() => {
      if (!searchMedicine.trim()) {
        setMedicineDetails(allProducts);
        setMedicineDetailsError("");
        return;
      }

      const query = searchMedicine.toLowerCase();
      const filtered = allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          (p.category && p.category.toLowerCase().includes(query)) ||
          (p.composition && p.composition.toLowerCase().includes(query)),
      );

      setMedicineDetails(filtered);
      if (filtered.length === 0) {
        setMedicineDetailsError("No matching products found");
      } else {
        setMedicineDetailsError("");
      }
    }, [searchMedicine, allProducts]);

    /* ---------- Close Dropdown when clicking outside ---------- */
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
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    /* ---------- Select Medicine from Search ---------- */
    const handleSelectMedicine = (
      med: MedicineSearchInfo,
      specificBatch: any = null,
    ) => {
      const batches = (med as any).batches || [];
      const targetBatch =
        specificBatch || (batches.length > 0 ? batches[0] : null);

      const selectData = {
        _id: med._id,
        batchId: targetBatch?._id || "",
        name: med.name,
        category: med.category ?? "",
        composition: med.composition ?? "",
        packSize: med.packSize,
        strength: (med as any).strength || "",
        form: (med as any).form || "",
        manufacturer: (med as any).manufacturer || "",
        batchNumber: targetBatch?.batchNumber || targetBatch?.batchNo || "",
        expiryDate: targetBatch?.expiryDate
          ? formatExpiryDate(targetBatch.expiryDate)
          : "",
        hsn: targetBatch?.hsnCode || (med as any).hsnCode || (med as any).hsn || med.medicineCode || "",
        itemCode: targetBatch?.itemCode || (med as any).itemCode || "",
        quantity: 1,
        mrp: targetBatch?.mrp || med.mrp || 0,
        purchasePrice:
          targetBatch?.purchasePrice || (med as any).purchasePrice || 0,
        sellPrice: targetBatch?.mrp || med.mrp || 0,
        gstRate: med.gstRate ?? 0,
        gstAmount: med.gstAmount ?? 0,
        totalPrice: targetBatch?.mrp || med.mrp || 0,
        isFromSearch: true,
        freeQuantity: 0,
      };

      setMedicines((prev) => [selectData, ...prev]);
      setMedicineErrors((prev) => [{} as MedicineInfoError, ...prev]);
      // setSearchMedicine("");
      // setMedicineDetails([]);
      // setMedicineDetailsError("");
      setShowProductDropdown(false);
    };

    /* ---------- Add Medicine ---------- */
    // const handleAddNewMedicine = () => {
    //     const newMed: MedicineInfo = {
    //         name: "",
    //         category: "",
    //         composition: "",
    //         packSize: "",
    //         quantity: 1,
    //         mrp: 0,
    //         purchasePrice: 0,
    //         sellPrice: 0,
    //         gstRate: 0,
    //         gstAmount: 0,
    //         totalPrice: 0,
    //         deliveryDate: new Date().toISOString().split("T")[0],
    //         isFromSearch: false,
    //         batchNumber: "",
    //         expiryDate: "",
    //         hsn: "",
    //     };
    //     setMedicines((prev) => [newMed, ...prev]);
    //     setMedicineErrors((prev) => [{} as MedicineInfoError, ...prev]);
    // };

    /* ---------- Remove Medicine ---------- */
    const handleRemoveMedicine = (index: number) => {
      setMedicines((prev) => prev.filter((_, i) => i !== index));
      setMedicineErrors((prev) => prev.filter((_, i) => i !== index));
    };

    /* ---------- Reset Medicine Form ---------- */
    const hanldeResetMedicineForm = (index: number) => {
      const resetData: MedicineInfo = {
        name: "",
        category: "",
        composition: "",
        packSize: "",
        mrp: 0,
        quantity: 1,
        purchasePrice: 0,
        sellPrice: 0,
        gstRate: 0,
        gstAmount: 0,

        totalPrice: 0,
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
      if (
        ["mrp", "sellPrice", "gstRate"].includes(field as string)
      ) {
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
      } else if (
        ["quantity", "freeQuantity"].includes(field as string)
      ) {
        if (rawValue === "" || rawValue === null || rawValue === undefined) {
          value = "" as MedicineInfo[K];
        } else {
          const numValue = Number(rawValue);
          value = (isNaN(numValue) ? "" : numValue) as MedicineInfo[K];
        }
      }

      current[field] = value;

      if (
        field === "gstRate" ||
        field === "sellPrice" ||
        field === "quantity"
      ) {
        const gstRate = Number(current.gstRate) || 0;
        const sellPrice = Number(current.sellPrice) || 0;
        const quantity = Number(current.quantity) || 0;
        const taxableAmount = sellPrice * quantity;
        const gstAmount = (taxableAmount * gstRate) / 100;
        const totalPrice = taxableAmount + gstAmount;

        current.gstAmount = Number(gstAmount.toFixed(2));
        current.totalPrice = Number(totalPrice.toFixed(2));
      }

      updated[index] = current;
      setMedicines(updated);

      const errors = [...medicineErrors];
      if (errors[index]) delete errors[index][field as string];
      setMedicineErrors(errors);
    };

    /* ---------- Handle Blur ---------- */
    const handleBlur = <K extends keyof MedicineInfo>(
      index: number,
      field: K,
      rawValue: MedicineInfo[K],
    ) => {
      if (["mrp", "sellPrice", "gstRate"].includes(field as string)) {
        if (typeof rawValue === "string" && rawValue.trim() !== "") {
          const num = Number(rawValue);
          if (!isNaN(num)) {
            const updated = [...medicines];
            updated[index] = { ...updated[index], [field]: num };
            setMedicines(updated);
          }
        }
      }

      const value = (
        ["mrp", "sellPrice", "gstRate"].includes(field as string)
          ? (rawValue === "" || rawValue === null || rawValue === undefined ? "" : Number(rawValue))
          : rawValue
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
        case "sellPrice":
          const priceNum: number =
            typeof value === "string" ? Number(value) : (value as number);
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            isNaN(priceNum)
          ) {
            return "Sell Price is required";
          } else if (priceNum <= 0) {
            return "Sell Price must be greater than 0";
          } else if (priceNum > 100000) {
            return "Sell Price must not exceed ₹1,00,000";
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

        medicines.forEach((med, index) => {
          const errors: Partial<MedicineInfoError> = {};

          // Validate quantity
          const qtyNum =
            typeof med.quantity === "string"
              ? Number(med.quantity)
              : med.quantity;
          if (
            med.quantity === "" ||
            med.quantity === null ||
            med.quantity === undefined ||
            isNaN(qtyNum) ||
            qtyNum < 1
          ) {
            errors.quantity = "Quantity must be at least 1";
            if (!firstInvalidKey) firstInvalidKey = `${index}-quantity`;
          } else if (qtyNum > 100000) {
            errors.quantity = "Quantity must not exceed 100,000";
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
            errors.mrp = "MRP must be greater than 0";
            if (!firstInvalidKey) firstInvalidKey = `${index}-mrp`;
          } else if (mrpNum > 100000) {
            errors.mrp = "MRP must not exceed ₹1,00,000";
            if (!firstInvalidKey) firstInvalidKey = `${index}-mrp`;
          }

          // Validate sellPrice
          const priceNum =
            typeof med.sellPrice === "string"
              ? Number(med.sellPrice)
              : med.sellPrice;
          if (
            med.sellPrice === "" ||
            med.sellPrice === null ||
            med.sellPrice === undefined ||
            isNaN(priceNum) ||
            priceNum <= 0
          ) {
            errors.sellPrice = "Sell Price must be greater than 0";
            if (!firstInvalidKey) firstInvalidKey = `${index}-sellPrice`;
          } else if (priceNum > 100000) {
            errors.sellPrice = "Sell Price must not exceed ₹1,00,000";
            if (!firstInvalidKey) firstInvalidKey = `${index}-sellPrice`;
          }

          // Validate GST Rate
          if (med.gstRate && med.gstRate !== "") {
            const gstNum =
              typeof med.gstRate === "string"
                ? Number(med.gstRate)
                : med.gstRate;
            if (isNaN(gstNum) || gstNum < 0) {
              errors.gstRate = "GST Rate cannot be negative";
              if (!firstInvalidKey) firstInvalidKey = `${index}-gstRate`;
            } else if (gstNum > 100) {
              errors.gstRate = "GST Rate cannot exceed 100%";
              if (!firstInvalidKey) firstInvalidKey = `${index}-gstRate`;
            }
          }

          // Validate deliveryDate removed

          newErrors.push(errors as MedicineInfoError);
        });

        setMedicineErrors(newErrors);

        const hasError = newErrors.some((err) => Object.keys(err).length > 0);
        if (hasError) {
          valid = false;
          requestAnimationFrame(() => {
            if (firstInvalidKey) {
              const el = inputRefs.current[firstInvalidKey];
              el?.focus();
              el?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          });
          return valid;
        }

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
            htmlMessage += `<li>Medicine: <b style="color:#d63384;">${name}</b> with Pack Size: <b style="color:#0d6efd;">${packSize}</b> appears in Medicines - ${indexes.join(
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

        return valid;
      },
    }));

    const colorMap: Record<string, string> = {
      green: "text-green-500 hover:text-green-600 bg-green-200 text-green-700",
      emerald:
        "text-emerald-500 hover:text-emerald-600 bg-emerald-200 text-emerald-700",
      red: "text-red-500 hover:text-red-600 bg-red-200 text-red-700",
    };

    /* ------- Render ------- */
    return (
      <div className="w-full">
        {/* Sticky Part */}
        <div className="w-full p-3 sticky top-16 bg-gray-50 dark:bg-slate-900 z-10 border-b border-gray-200 dark:border-gray-700 shadow-sm">
          {/* Medicine Search Details*/}
          <div className="flex gap-2 flex-col w-full mb-3">
            {/* Search Section */}
            <div className="w-full flex gap-2">
              {/* Combobox */}
              <div className="relative w-full" ref={productDropdownRef}>
                <div className="flex gap-2 items-center w-full border text-sm focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500 px-3 py-1.5 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 transition-all duration-200 border-slate-200 dark:border-neutral-700">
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
                    onChange={(e) => {
                      setSearchMedicine(e.target.value);
                      setShowProductDropdown(true);
                      ensureProductsLoaded();
                    }}
                    onFocus={() => {
                      setShowProductDropdown(true);
                      ensureProductsLoaded();
                    }}
                    onClick={() => {
                      setShowProductDropdown(true);
                      ensureProductsLoaded();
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
                        {medicineDetails.map((med) => {
                          const batches = (med as any).batches || [];
                          const totalQty = batches.reduce(
                            (sum: number, b: any) =>
                              sum + (b.quantityAvailable || 0),
                            0,
                          );

                          return (
                            <div
                              key={med?._id}
                              onClick={() => handleSelectMedicine(med)}
                              className="group cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-b-0 hover:bg-green-50 dark:hover:bg-green-900/40 px-4 py-3 transition-all duration-200"
                            >
                              {/* Header: Medicine name + Generic */}
                              <div className="flex justify-between items-center">
                                <div className="flex flex-col flex-1">
                                  <div className="flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-green-600 dark:text-green-400">
                                    <MdLocalPharmacy
                                      className="text-green-500 dark:text-green-400 flex-shrink-0"
                                      size={18}
                                    />
                                    <span>{med.name}</span>
                                  </div>
                                  <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                                    <span className="font-semibold whitespace-nowrap">
                                      Composition:
                                    </span>
                                    <span className="break-words">
                                      {med.composition || "N/A"}
                                    </span>
                                  </div>
                                </div>
                                {med.category && (
                                  <span className="text-[11px] sm:text-xs font-medium bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-md flex-shrink-0 ml-2">
                                    {med.category}
                                  </span>
                                )}
                              </div>

                              {/* Info grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-700 dark:text-gray-300">
                                <p>
                                  <span className="font-semibold">Pack:</span>{" "}
                                  {med.packSize || "-"}
                                </p>
                                <p>
                                  <span className="font-semibold">Stock:</span>{" "}
                                  <span className="font-bold text-gray-900 dark:text-white">
                                    {totalQty}
                                  </span>
                                </p>
                                <p>
                                  <span className="font-semibold">
                                    Batches:
                                  </span>{" "}
                                  {batches.length}
                                </p>
                              </div>

                              {/* Batches Preview */}
                              {batches.length > 0 && (
                                <div className="mt-2 pl-2 border-l-2 border-green-200 dark:border-green-800">
                                  <div className="flex flex-wrap gap-2">
                                    {batches
                                      .slice(0, 3)
                                      .map((b: any, idx: number) => (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectMedicine(med, b);
                                          }}
                                          className="text-[10px] bg-gray-100 hover:bg-green-200 dark:bg-gray-800 dark:hover:bg-green-900 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 transition-colors"
                                        >
                                          {b.batchNo} ({b.quantityAvailable}) -
                                          Exp: {formatExpiryDate(b.expiryDate)}
                                        </button>
                                      ))}
                                    {batches.length > 3 && (
                                      <span className="text-[10px] text-gray-500 px-1 py-0.5">
                                        +{batches.length - 3} more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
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
              {/* <button
                            className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white rounded-md flex items-center gap-1 text-sm w-44 px-3 py-1.5 shadow-sm transition-colors duration-200 flex-shrink-0"
                            onClick={handleAddNewMedicine}
                        >
                            <IoMdAdd size={16} /> Add Product
                        </button> */}
            </div>
          </div>

          {/* Note */}
          <div className="w-full p-3 bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 dark:border-amber-600 rounded-md shadow-sm">
            <p className="font-medium text-sm text-amber-800 dark:text-amber-300">
              Note: Each medicine entry must have a unique name and pack size.
              Duplicates are not allowed.
            </p>
          </div>
        </div>

        {/* Medicine List */}
        {medicines.length === 0 ? (
          <div className="m-3">
            <p className="font-semibold text-sm text-red-500">
              * Please add at least one medicine
            </p>
          </div>
        ) : (
          <div className="w-full flex flex-col lg:flex-row items-start gap-4 px-2 sm:px-3">
            {/* Product List */}
            <div className="w-full lg:w-3/4 flex flex-col gap-3 max-h-screen overflow-auto hover-scroll">
              {medicines.map((med, index) => (
                <div
                  key={index}
                  className="w-full border border-slate-200 dark:border-neutral-700 rounded-md bg-white dark:bg-gray-950 flex flex-col gap-3"
                >
                  <div className="w-full bg-emerald-600 dark:bg-emerald-800 px-4 h-[50px] rounded-t-xl text-white flex gap-4 justify-between items-center shadow-2xs border-b border-emerald-700/50">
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
                      {[
                        {
                          icon: IoDuplicate,
                          color: "green",
                          label: "Add Duplicate",
                          action: handleAddDuplicateMedicine,
                        },
                        {
                          icon: RiResetLeftFill,
                          color: "emerald",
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
                          <span className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-10">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Medicine Form */}
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 px-3 pb-3">
                    {medicineFields.map((field) => (
                      <div
                        key={field.name}
                        className={`${
                          field.name === "composition" || field.name === "name"
                            ? "col-span-full"
                            : ""
                        }`}
                      >
                        <Label required={field.required}>{field.label}</Label>
                        {field.name === "composition" ? (
                          <Textarea
                            ref={(el) => {
                              inputRefs.current[`${index}-${field.name}`] = el;
                            }}
                            name={field.name}
                            id={`${index}-${field.name}`}
                            placeholder={field.placeholder}
                            value={
                              med[field.name as keyof MedicineInfo] as string
                            }
                            onChange={(e) =>
                              handleChange(
                                index,
                                field.name as keyof MedicineInfo,
                                e.target.value as any,
                              )
                            }
                            onBlur={(e) =>
                              handleBlur(
                                index,
                                field.name as keyof MedicineInfo,
                                e.target.value as any,
                              )
                            }
                            readOnly={(field as any).readOnly}
                            resize={false}
                            className={`h-20 px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${
                              medicineErrors[index]?.[field.name]
                                ? "border-red-500 focus:ring-red-500"
                                : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                            }`}
                          />
                        ) : (
                          <Input
                            ref={(el) => {
                              inputRefs.current[`${index}-${field.name}`] = el;
                            }}
                            type={field.type}
                            name={field.name}
                            id={`${index}-${field.name}`}
                            placeholder={field.placeholder}
                            value={med[field.name as keyof MedicineInfo] as any}
                            onChange={(e) =>
                              handleChange(
                                index,
                                field.name as keyof MedicineInfo,
                                e.target.value as any,
                              )
                            }
                            onBlur={(e) =>
                              handleBlur(
                                index,
                                field.name as keyof MedicineInfo,
                                e.target.value as any,
                              )
                            }
                            readOnly={(field as any).readOnly}
                            step={field.type === "number" ? "any" : undefined}
                            className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${
                              medicineErrors[index]?.[field.name]
                                ? "border-red-500 focus:ring-red-500"
                                : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                            }`}
                          />
                        )}
                      </div>
                    ))}

                    {/* Quantity Control */}
                    <div>
                      <Label required>Quantity</Label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (Number(med.quantity) > 1) {
                              handleChange(
                                index,
                                "quantity",
                                Number(med.quantity) - 1,
                              );
                            }
                          }}
                          className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md transition-colors cursor-pointer flex items-center justify-center shrink-0"
                        >
                          <IoMdRemove size={16} />
                        </button>
                        <Input
                          ref={(el) => {
                            inputRefs.current[`${index}-quantity`] = el;
                          }}
                          type="number"
                          name="quantity"
                          id={`${index}-quantity`}
                          value={med.quantity}
                          placeholder="Enter quantity"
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
                          className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 text-center ${
                            medicineErrors[index]?.quantity
                              ? "border-red-500 focus:ring-red-500"
                              : "border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500"
                          }`}
                          hint={medicineErrors[index]?.quantity}
                          error={Boolean(medicineErrors[index]?.quantity)}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleChange(
                              index,
                              "quantity",
                              Number(med.quantity) + 1,
                            );
                          }}
                          className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md transition-colors cursor-pointer flex items-center justify-center shrink-0"
                        >
                          <IoMdAdd size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Free Quantity Control */}
                    <div>
                      <Label>Free Qty</Label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (Number(med.freeQuantity) > 0) {
                              handleChange(
                                index,
                                "freeQuantity",
                                Number(med.freeQuantity) - 1,
                              );
                            }
                          }}
                          className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md transition-colors cursor-pointer flex items-center justify-center shrink-0"
                        >
                          <IoMdRemove size={16} />
                        </button>
                        <Input
                          ref={(el) => {
                            inputRefs.current[`${index}-freeQuantity`] = el;
                          }}
                          type="number"
                          name="freeQuantity"
                          id={`${index}-freeQuantity`}
                          value={med.freeQuantity ?? 0}
                          placeholder="Free"
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "") {
                              handleChange(index, "freeQuantity", "");
                            } else {
                              const numValue = Number(value);
                              if (!Number.isNaN(numValue)) {
                                handleChange(index, "freeQuantity", numValue);
                              }
                            }
                          }}
                          className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 text-center border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleChange(
                              index,
                              "freeQuantity",
                              Number(med.freeQuantity || 0) + 1,
                            );
                          }}
                          className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md transition-colors cursor-pointer flex items-center justify-center shrink-0"
                        >
                          <IoMdAdd size={16} />
                        </button>
                      </div>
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
                                  Number(med.sellPrice) *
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
                                  Number(med.sellPrice) *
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
                                Number(med.sellPrice) *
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
                            ₹{Number(med.gstAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                            Number(med.totalPrice || 0)
                          ).toFixed(2),
                        ).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout Section */}
            <div className="w-full lg:w-1/4 lg:sticky lg:top-32">
              <SellCheckout
                medicines={medicines}
                onUpdate={setCheckout}
                initialPaymentTerms={initialPaymentTerms}
              />
            </div>
          </div>
        )}
      </div>
    );
  },
);

SellMedicine.displayName = "SellMedicine";
export default SellMedicine;
