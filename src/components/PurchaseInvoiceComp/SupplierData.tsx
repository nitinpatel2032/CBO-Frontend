import {
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
  useEffect,
  useMemo,
} from "react";
import Cookies from "js-cookie";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";

/* ---------- Icons ---------- */
import { RiUserFill } from "react-icons/ri";
import { BiSolidUserCircle } from "react-icons/bi";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { TbFileCertificate, TbMapPin } from "react-icons/tb";
import { IoSearch } from "react-icons/io5";
import { MdLocalPharmacy } from "react-icons/md";
import { IoMdSad } from "react-icons/io";
import { AiFillSafetyCertificate } from "react-icons/ai";

/* ---------- Server ---------- */
import axios from "axios";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedSupplier, setCachedSupplier, getCachedList, setCachedList } from "../../helper/sessionCache";

/* ---------- UI ---------- */
import Spinner from "../ui/Spinner/Spinner";
import Textarea from "../form/input/TextArea";

/* ---------- Interfaces ---------- */
interface SupplierInfo {
  _id?: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
  dlNo?: string;
  gstin: string;
  cin?: string;

}

interface SupplierInfoError {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  pincode: string;
  dlNo?: string;
  gstin: string;
  cin?: string;
}

interface Props {
  onUpdate: (data: SupplierInfo) => void;
  deliveryRef?: React.RefObject<{ validate: () => boolean; fillDummyData: () => void } | null>;
  initialData?: SupplierInfo;
  entryMode?: boolean;
  editEntryMode?: boolean;
}

const SupplierData = forwardRef(({ onUpdate, initialData, entryMode, editEntryMode }: Props, ref) => {

  /* ---------- Refs ---------- */
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const dlNoRef = useRef<HTMLInputElement>(null);
  const gstinRef = useRef<HTMLInputElement>(null);
  const cinRef = useRef<HTMLInputElement>(null);
  const pinRef = useRef<HTMLInputElement>(null);


  /* ---------- States ---------- */
  const [supplierInfo, setSupplierInfo] = useState<SupplierInfo>(initialData || {
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    pincode: "",
    dlNo: "",
    gstin: "",
    cin: "",

  });

  const [supplierInfoError, setSupplierInfoError] = useState<SupplierInfoError>(
    {
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      dlNo: "",
      gstin: "",
      cin: "",
    }
  );

  /* ---------- Search Supplier States ---------- */
  const [searchSupplier, setSearchSupplier] = useState<string>("");
  const [searchSupplierLoading, setSearchSupplierLoading] =
    useState<boolean>(false);
  const [allSuppliers, setAllSuppliers] = useState<SupplierInfo[]>([]);
  const [supplierDetails, setSupplierDetails] = useState<SupplierInfo[]>([]);
  const [supplierDetailsError, setSupplierDetailsError] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const initializedRef = useRef(false);
  const initialDataString = useMemo(() => JSON.stringify(initialData), [initialData]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* ---------- Update state when initialData changes ---------- */
  useEffect(() => {
    if (initialData && !initializedRef.current) {
      setSupplierInfo(initialData);
      onUpdate(initialData);
      initializedRef.current = true;
    } else if (initialData && initializedRef.current && initialDataString !== JSON.stringify(supplierInfo)) {
      setSupplierInfo(initialData);
    }
  }, [initialDataString]);

  /* ---------- Fetch All Suppliers on Mount ---------- */
  useEffect(() => {
    const fetchAllSuppliers = async () => {
      const cached = getCachedList("suppliers_namesOnly");
      if (cached) {
        setAllSuppliers(cached);
        setSupplierDetails(cached);
        setSupplierDetailsError("");
        return;
      }

      setSearchSupplierLoading(true);
      const token = Cookies.get("CBO-Token");

      try {
        const res = await axios.get(`${BACKEND_URL}/suppliers?namesOnly=true`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const suppliers = res?.data?.data || [];
        const mappedSuppliers = suppliers.map((s: any) => ({
          _id: s._id,
          name: s.name || "",
        }));

        setCachedList("suppliers_namesOnly", mappedSuppliers);
        setAllSuppliers(mappedSuppliers);
        setSupplierDetails(mappedSuppliers); // Show all by default
        setSupplierDetailsError("");
      } catch (err: any) {
        setAllSuppliers([]);
        setSupplierDetails([]);
        setSupplierDetailsError(
          err?.response?.data?.message || "Failed to load suppliers"
        );
      } finally {
        setSearchSupplierLoading(false);
      }
    };

    fetchAllSuppliers();
  }, []);

  /* ---------- Filter Suppliers Locally ---------- */
  useEffect(() => {
    if (!searchSupplier.trim()) {
      // Show all suppliers when search is empty
      setSupplierDetails(allSuppliers);
      setSupplierDetailsError("");
      return;
    }

    // Filter suppliers locally
    const searchLower = searchSupplier.toLowerCase();
    const filtered = allSuppliers.filter(s =>
      s.name?.toLowerCase().includes(searchLower) ||
      s.contactPerson?.toLowerCase().includes(searchLower) ||
      s.phone?.includes(searchSupplier) ||
      s.email?.toLowerCase().includes(searchLower)
    );

    setSupplierDetails(filtered);
    setSupplierDetailsError(filtered.length === 0 ? "No suppliers found" : "");
  }, [searchSupplier, allSuppliers]);

  /* ---------- Close Dropdown on Outside Click ---------- */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---------- Input Config ---------- */
  const supplierFields = [
    {
      name: "name",
      label: "Supplier Name",
      placeholder: "Enter supplier name",
      type: "text",
      required: true,
      ref: nameRef,
      maxLength: 100,
      pattern: "[a-zA-Z0-9\\s&.,-]{3,100}",
      title: "Supplier name must be 3-100 characters (letters, numbers, spaces, &, ., comma, -)",
      icon: (
        <RiUserFill
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "contactPerson",
      label: "Contact Person",
      placeholder: "Enter contact person name",
      type: "text",
      required: false,
      ref: contactRef,
      maxLength: 50,
      pattern: "[a-zA-Z\\s.]{3,50}",
      title: "Contact person name must be 3-50 characters (letters, spaces, dots)",
      icon: (
        <BiSolidUserCircle
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "email",
      label: "Email",
      placeholder: "Enter supplier email",
      type: "email",
      required: false,
      ref: emailRef,
      maxLength: 100,
      pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
      title: "Enter a valid email address",
      icon: (
        <MdEmail
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "phone",
      label: "Phone Number",
      placeholder: "Enter phone number",
      type: "tel",
      ref: phoneRef,
      required: false,
      maxLength: 13,
      pattern: "(\\+91[-\\s]?)?[6-9][0-9]{9}",
      title: "Enter a valid Indian mobile number (10 digits starting with 6-9, optional +91)",
      icon: (
        <MdPhone
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "dlNo",
      label: "Drug Licence (DL)",
      placeholder: "Enter DL No.",
      type: "text",
      required: false,
      ref: dlNoRef,
      maxLength: 100,
      pattern: "[A-Z0-9\\-\\/\\.\\s&]{3,100}",
      title: "Drug Licence can contain letters, numbers, dashes, slashes, dots, spaces and &",
      icon: (
        <AiFillSafetyCertificate
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "address",
      label: "Address",
      placeholder: "Enter supplier address",
      type: "text",
      required: true,
      ref: addressRef,
      maxLength: 250,
      pattern: "",
      title: "Address",
      icon: (
        <MdLocationOn
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "gstin",
      label: "GSTIN",
      placeholder: "Enter GSTIN",
      type: "text",
      required: false,
      ref: gstinRef,
      maxLength: 15,
      pattern: "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}",
      title: "GSTIN must be 15 characters: 2 digits (state), 10 char PAN, entity number, Z, checksum",
      icon: (
        <TbFileCertificate
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "cin",
      label: "CIN",
      placeholder: "Enter CIN",
      type: "text",
      required: false,
      ref: cinRef,
      maxLength: 21,
      pattern: "[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}",
      title: "CIN must be 21 characters: 1 letter, 5 digits, 2 letters, 4 digits, 3 letters, 6 digits",
      icon: (
        <TbFileCertificate
          className="ml-0.5 dark:text-white/90 text-gray-800"
          size={18}
        />
      ),
    },
    {
      name: "pincode",
      label: "Pincode",
      placeholder: "Enter Pincode",
      type: "text",
      required: true,
      ref: pinRef,
      maxLength: 6,
      pattern: "[0-9]{6}",
      title: "Pincode must be exactly 6 digits",
      icon: (
        <TbMapPin
        className="ml-0.5 dark:text-white/90 text-gray-800"
        size={18}
        />
      ),
    },
  ] as const;

  /* ---------- Handlers ---------- */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Input validation for specific fields
    if (name === "phone") {
      // Allow +91 prefix and digits, Indian mobile format
      if (!/^(\+91[-\s]?)?[0-9]*$/.test(value) || value.length > 13) return;
    } else if (name === "gstin") {
      // GSTIN: 2 digits + 5 letters + 4 digits + 1 letter + 1 alphanumeric + Z + 1 alphanumeric
      processedValue = value.toUpperCase();
      if (!/^[0-9]{0,2}[A-Z]{0,5}[0-9]{0,4}[A-Z]{0,1}[1-9A-Z]{0,1}Z?[0-9A-Z]{0,1}$/.test(processedValue) || processedValue.length > 15) return;
    } else if (name === "cin") {
      // CIN: 1 letter + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits
      processedValue = value.toUpperCase();
      if (!/^[A-Z]{0,1}[0-9]{0,5}[A-Z]{0,2}[0-9]{0,4}[A-Z]{0,3}[0-9]{0,6}$/.test(processedValue) || processedValue.length > 21) return;
    } else if (name === "dlNo") {
      // DL: Allow alphanumeric, dash, slash, dot, space
      processedValue = value.toUpperCase();
      if (!/^[A-Z0-9\-\/\.\s&]*$/.test(processedValue) || processedValue.length > 100) return;
    } else if (name === "pincode") {
      processedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (supplierInfoError[name as keyof SupplierInfoError]) {
      setSupplierInfoError((prev) => ({ ...prev, [name]: "" }));
    }

    const updated = { ...supplierInfo, [name]: processedValue };
    setSupplierInfo(updated);
    onUpdate(updated);
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleSupplierSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchSupplier(e.target.value);
    setShowDropdown(true); // Show dropdown when typing
  };

  const handleSelectSupplierDetails = async (data: SupplierInfo) => {
    if (data._id) {
      const cached = getCachedSupplier(data._id);
      if (cached) {
        setSupplierInfo(cached);
        onUpdate(cached);
        setShowDropdown(false);
        setSearchSupplier("");
        setSupplierInfoError({
          name: "",
          contactPerson: "",
          email: "",
          phone: "",
          address: "",
          pincode: "",
          dlNo: "",
          gstin: "",
          cin: "",
        });
        return;
      }

      try {
        setSearchSupplierLoading(true);
        const token = Cookies.get("CBO-Token");
        const res = await axios.get(`${BACKEND_URL}/suppliers/${data._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success && res.data.data) {
          const s = res.data.data;
          const fullData: SupplierInfo = {
            _id: s._id,
            name: s.name || data.name || "",
            contactPerson: s.contactPersons?.[0]?.name || data.contactPerson || "",
            email: s.contactPersons?.[0]?.email || data.email || "",
            phone: s.contactPersons?.[0]?.phone || data.phone || "",
            address: s.address || data.address || "",
            pincode: s.pincode || data.pincode || "",
            dlNo: s.drugLicenseNo || data.dlNo || "",
            gstin: s.gstin || data.gstin || "",
            cin: s.cin || data.cin || "",
          };
          setCachedSupplier(data._id, fullData);
          setSupplierInfo(fullData);
          onUpdate(fullData);
          setShowDropdown(false);
          setSearchSupplier("");
          setSupplierInfoError({
            name: "",
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
            pincode: "",
            dlNo: "",
            gstin: "",
            cin: "",
          });
          return;
        }
      } catch (err) {
        console.error("Error fetching full supplier details:", err);
      } finally {
        setSearchSupplierLoading(false);
      }
    }

    setSupplierInfo(data);
    onUpdate(data);
    setShowDropdown(false);
    setSearchSupplier("");
    setSupplierInfoError({
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      dlNo: "",
      gstin: "",
      cin: "",
    });
  };

  /* ---------- Fill Dummy Data ---------- */
  const fillDummyData = () => {
    const dummyData: SupplierInfo = {
      name: "ABC Pharmaceuticals Ltd",
      contactPerson: "Rajesh Kumar",
      email: "rajesh.kumar@abcpharma.com",
      phone: "+91-9876543210",
      address: "123, Industrial Area, Phase 2, Sector 15, Mumbai, Maharashtra - 400001",
      pincode: "400001",
      dlNo: "ABC01D2025UP123456",
      gstin: "27ABCDE1234F2Z5",
      cin: "L12345UP2025ABC123456",

    };
    setSupplierInfo(dummyData);
    onUpdate(dummyData);
    setSupplierInfoError({
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      pincode: "",
      dlNo: "",
      gstin: "",
      cin: "",

    });
  };

  const validateField = (name: string, value: string) => {
    let error = "";

    switch (name) {
      case "name":
        if (!value.trim()) {
          error = "Supplier name is required";
        } else if (value.trim().length < 3) {
          error = "Supplier name must be at least 3 characters";
        } else if (value.trim().length > 100) {
          error = "Supplier name must not exceed 100 characters";
        } else if (!/^[a-zA-Z0-9\s&.,-]+$/.test(value.trim())) {
          error = "Supplier name contains invalid characters";
        }
        break;
      case "contactPerson":
        if (value.trim()) {
          if (value.trim().length < 3) {
            error = "Contact person name must be at least 3 characters";
          } else if (value.trim().length > 50) {
            error = "Contact person name must not exceed 50 characters";
          } else if (!/^[a-zA-Z\s.]+$/.test(value.trim())) {
            error = "Contact person name can only contain letters, spaces and dots";
          }
        }
        break;
      case "email":
        if (value.trim()) {
          if (value.trim().length > 100) {
            error = "Email must not exceed 100 characters";
          } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value.trim())) {
            error = "Invalid email address format";
          }
        }
        break;
      case "phone":
        if (value.trim()) {
          if (!/^(\+91[-\s]?)?[6-9][0-9]{9}$/.test(value.trim())) {
            error = "Phone must be a valid Indian mobile number (10 digits starting with 6-9)";
          }
        }
        break;
      case "address":
        if (!value.trim()) {
          error = "Address is required";
        } else if (value.trim().length < 10) {
          error = "Address must be at least 10 characters";
        } else if (value.trim().length > 250) {
          error = "Address must not exceed 250 characters";
        }
        break;
      case "pincode":
        if (!value.trim()) {
          error = "Pincode is required";
        } else if (!/^\d{6}$/.test(value.trim())) {
          error = "Pincode must be exactly 6 digits";
        }
        break;
      // case "gstin":
      //   if (!value.trim()) {
      //     error = "GSTIN is required";
      //   } else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.trim())) {
      //     error = "Invalid GSTIN format (e.g., 27ABCDE1234F2Z5)";
      //   }
      //   break;
      // case "dlNo":
      //   if (!value.trim()) {
      //     error = "Drug Licence is required";
      //   } else if (!/^[A-Z0-9\-\/\.\s&]{3,100}$/.test(value.trim())) {
      //     error = "Invalid characters in Drug Licence";
      //   }
      //   break;
      // case "cin":
      //   if (!value.trim()) {
      //     error = "CIN is required";
      //   } else if (!/^[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(value.trim())) {
      //     error = "Invalid CIN format (e.g., L12345UP2025ABC123456)";
      //   }
      //   break;
      default:
        break;
    }

    setSupplierInfoError((prev) => ({ ...prev, [name]: error }));
    return error === "";
  };

  /* ---------- Expose validate() and fillDummyData to parent ---------- */
  useImperativeHandle(ref, () => ({
    validate: () => {
      let valid = true;

      for (const field of supplierFields) {
        const name = field.name;
        const value = supplierInfo[name];
        const isValid = validateField(name, value ? String(value) : "");

        if (!isValid && valid) {
          field.ref?.current?.focus();
          valid = false;
        }
      }

      return valid;
    },
    fillDummyData: () => {
      fillDummyData();
    },
  }));

  return (
    <div className="w-full p-3">
      {/* Supplier Search Details */}
      {/* Supplier Header */}
      <div className="w-full mb-3 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-3 py-1.5 text-base rounded-md text-white font-medium shadow-sm flex justify-between items-center">
        <span>Supplier Details</span>

        {/* Combobox */}
        {!entryMode && !editEntryMode && (
          <div className="relative w-1/2 md:w-1/3" ref={dropdownRef}>
            <div className="flex gap-2 items-center flex-1 border border-slate-300 dark:border-slate-600 text-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 px-3 py-1 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 text-slate-800">
              <IoSearch className="dark:text-white/90 text-gray-800" size={16} />
              <input
                type="text"
                className="w-full text-sm focus:outline-none dark:text-slate-300 bg-transparent"
                placeholder="Search or select supplier..."
                onChange={handleSupplierSearch}
                onFocus={() => setShowDropdown(true)}
                value={searchSupplier}
              />
              <div className="w-4 h-4">{searchSupplierLoading && <Spinner />}</div>
            </div>

            {/* Dropdown List */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
                {supplierDetails?.length > 0 ? (
                  <div className="flex flex-col">
                    {supplierDetails.map((s, i) => (
                      <button
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-gray-800 dark:text-gray-100 transition-colors duration-150 border-b border-gray-100 dark:border-gray-800 last:border-b-0"
                        key={i}
                        onClick={() => {
                          handleSelectSupplierDetails(s);
                        }}
                      >
                        <MdLocalPharmacy
                          className="text-indigo-600 dark:text-indigo-400 flex-shrink-0"
                          size={18}
                        />{" "}
                        <span className="flex-1 truncate">
                          {s?.name} {s?.contactPerson && `(${s?.contactPerson})`}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="w-full p-3 text-center text-sm text-red-700 dark:text-red-400 flex justify-center items-center gap-2">
                    <IoMdSad size={20} /> {supplierDetailsError || "No suppliers found"}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
        {supplierFields.map((field) => (
          <div
            key={field.name}
            className={`${field.name === "address" ? "md:row-span-2" : ""}`}
          >
            <Label required={field.required}>
              {field.icon}
              {field.label}
            </Label>
            {field.name === "address" ? (
              <Textarea
                ref={field.ref as React.Ref<HTMLTextAreaElement>}
                name={field.name}
                id={field.name}
                placeholder={field.placeholder}
                value={supplierInfo[field.name]}
                onChange={handleChange}
                onBlur={handleBlur}
                resize={false}
                maxLength={250}
                readOnly={entryMode || editEntryMode}
                disabled={entryMode || editEntryMode}
                className={`h-28 px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${(entryMode || editEntryMode) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} ${supplierInfoError[field.name]
                  ? "border-red-500 focus:ring-red-500"
                  : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                  }`}
                hint={supplierInfoError[field.name]}
                error={Boolean(supplierInfoError[field.name])}
              />
            ) : (
              <Input
                ref={field.ref}
                type={field.type}
                name={field.name}
                id={field.name}
                placeholder={field.placeholder}
                value={supplierInfo[field.name as keyof SupplierInfo]}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={field.maxLength}
                pattern={field.pattern}
                title={field.title}
                disabled={(field as any).disabled || entryMode || editEntryMode}
                readOnly={entryMode || editEntryMode}
                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${(entryMode || editEntryMode) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} ${supplierInfoError[field.name as keyof SupplierInfoError]
                  ? "border-red-500 focus:ring-red-500"
                  : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                  }`}
                hint={supplierInfoError[field.name as keyof SupplierInfoError]}
                error={Boolean(supplierInfoError[field.name as keyof SupplierInfoError])}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

export default SupplierData;
