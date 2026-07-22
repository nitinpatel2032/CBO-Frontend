import React, {
    useRef,
    useState,
    useImperativeHandle,
    forwardRef,
    useEffect,
    useMemo,
} from "react";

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

/* ---------- Server ---------- */
/* ---------- Server ---------- */
import axios from "axios";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedCustomer, setCachedCustomer, getCachedList, setCachedList } from "../../helper/sessionCache";
import Cookies from "js-cookie";

/* ---------- UI ---------- */
import Spinner from "../ui/Spinner/Spinner";
import Textarea from "../form/input/TextArea";
import { AiFillSafetyCertificate } from "react-icons/ai";

/* ---------- Interfaces ---------- */
interface CustomerInfo {
    _id?: string;
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    pincode: string;
    gstin?: string;
    contactPersons?: { name: string; phone: string; email: string }[];
    drugLicenseNo?: string;
    panNo?: string;
    warehouseId?: string | { _id: string, name: string };
    [key: string]: any;
}

interface CustomerInfoError {
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    pincode: string;
    gstin?: string;
    drugLicenseNo?: string;
    panNo?: string;
    [key: string]: any;
}

interface Props {
    onUpdate: (data: CustomerInfo) => void;
    initialData?: CustomerInfo;
    scenario: "A" | "B" | "";
}

const CustomerData = forwardRef(({ onUpdate, initialData, scenario }: Props, ref) => {
    /* ---------- Refs ---------- */
    const nameRef = useRef<HTMLInputElement>(null);
    const contactRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const phoneRef = useRef<HTMLInputElement>(null);
    const addressRef = useRef<HTMLInputElement>(null);
    const gstinRef = useRef<HTMLInputElement>(null);
    const drugLicenseRef = useRef<HTMLInputElement>(null);
    const cinRef = useRef<HTMLInputElement>(null);
    const pinRef = useRef<HTMLInputElement>(null);

    /* ---------- States ---------- */
    const [customerInfo, setCustomerInfo] = useState<CustomerInfo>(initialData || {
        name: "",
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
        pincode: "",
        gstin: "",
        drugLicenseNo: "",
        panNo: "",
    });

    const [customerInfoError, setCustomerInfoError] = useState<CustomerInfoError>(
        {
            name: "",
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
            pincode: "",
            gstin: "",
        }
    );

    /* ---------- Search Customer States ---------- */
    const [searchCustomer, setSearchCustomer] = useState<string>("");
    const [searchCustomerLoading, setSearchCustomerLoading] =
        useState<boolean>(false);
    const [customerDetails, setCustomerDetails] = useState<CustomerInfo[]>([]);
    const [allCustomers, setAllCustomers] = useState<CustomerInfo[]>([]);
    const [customerDetailsError, setCustomerDetailsError] = useState<string>("");
    const [showDropdown, setShowDropdown] = useState<boolean>(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    const initializedRef = useRef(false);
    const initialDataString = useMemo(() => JSON.stringify(initialData), [initialData]);

    /* ---------- Update state when initialData changes ---------- */
    useEffect(() => {
        if (initialData && !initializedRef.current) {
            setCustomerInfo(initialData);
            onUpdate(initialData);
            initializedRef.current = true;
        } else if (initialData && initializedRef.current && initialDataString !== JSON.stringify(customerInfo)) {
            setCustomerInfo(initialData);
        }
    }, [initialDataString]);

    /* ---------- Fetch All Customers on Mount ---------- */
    useEffect(() => {
        const fetchAllCustomers = async () => {
            const cached = getCachedList("customers_namesOnly");
            if (cached) {
                setAllCustomers(cached);
                setCustomerDetails(cached);
                return;
            }

            setSearchCustomerLoading(true);
            try {
                const token = Cookies.get("CBO-Token");
                const res = await axios.get(`${BACKEND_URL}/customers?namesOnly=true`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const customers = res?.data?.customers || res?.data?.data || [];
                setCachedList("customers_namesOnly", customers);
                setAllCustomers(customers);
                setCustomerDetails(customers);
            } catch (err) {
                console.error("Failed to fetch customers", err);
            } finally {
                setSearchCustomerLoading(false);
            }
        };
        fetchAllCustomers();
    }, []);

    /* ---------- Debounced Server Search ---------- */
    useEffect(() => {
        const query = searchCustomer.trim();

        // If query is empty, show all customers fetched on mount
        if (!query) {
            setCustomerDetails(allCustomers);
            setCustomerDetailsError("");
            return;
        }

        // If query exists, search on server
        const timer = setTimeout(async () => {
            setSearchCustomerLoading(true);
            try {
                const res = await axios.get(`${BACKEND_URL}/customers/search?query=${query}`, {
                    headers: {
                        Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                    },
                });
                const customers = res?.data?.customers || res?.data?.data || [];
                setCustomerDetails(customers);

                if (customers.length === 0) {
                    setCustomerDetailsError("No customers found");
                } else {
                    setCustomerDetailsError("");
                }
            } catch (err) {
                console.error("Search failed", err);
                setCustomerDetails([]);
                setCustomerDetailsError("Error searching customers");
            } finally {
                setSearchCustomerLoading(false);
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [searchCustomer, allCustomers]);

    /* ---------- Close Dropdown on Click Outside ---------- */
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    /* ---------- Input Config ---------- */
    const customerFields = [
        {
            name: "name",
            label: "Customer Name",
            placeholder: "Enter customer name",
            type: "text",
            required: true,
            ref: nameRef,
            maxLength: 100,
            pattern: "[a-zA-Z0-9\\s&.,-]{3,100}",
            title: "Customer name must be 3-100 characters (letters, numbers, spaces, &, ., comma, -)",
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
            pattern: "[a-zA-Z\\s.]{2,50}",
            title: "Contact person name must be 2-50 characters (letters, spaces, dots)",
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
            placeholder: "Enter customer email",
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
            placeholder: "Enter phone (Phone or Email required)",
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
            name: "drugLicenseNo",
            label: "Drug Licence (DL)",
            placeholder: "Enter Drug Licence (DL)",
            type: "text",
            required: false,
            ref: drugLicenseRef,
            maxLength: 50,
            title: "Drug License Number",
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
            placeholder: "Enter customer address",
            type: "text",
            required: true,
            ref: addressRef,
            icon: (
                <MdLocationOn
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
        ...(scenario === "A" ? [
            {
                name: "gstin",
                label: "GSTIN",
                placeholder: "Enter GSTIN (Optional)",
                type: "text",
                required: false,
                ref: gstinRef,
                // maxLength: 15,
                // pattern: "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}",
                title: "GSTIN (27ABCDE1234F2Z5)",
                icon: (
                    <TbFileCertificate
                        className="ml-0.5 dark:text-white/90 text-gray-800"
                        size={18}
                    />
                ),
            }
        ] : []),
        ...(scenario === "B" ? [
            {
                name: "panNo",
                label: "PAN",
                placeholder: "Enter PAN (Optional)",
                type: "text",
                required: false,
                ref: cinRef,
                maxLength: 10,
                pattern: "^[A-Z]{5}[0-9]{4}[A-Z]{1}$",
                title: "PAN (ABCDE1234F)",
                icon: (
                    <TbFileCertificate
                        className="ml-0.5 dark:text-white/90 text-gray-800"
                        size={18}
                    />
                ),
            }
        ] : []),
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
        }
        // else if (name === "gstin") {
        // GSTIN: 2 digits + 5 letters + 4 digits + 1 letter + 1 alphanumeric + Z + 1 alphanumeric
        // processedValue = value.toUpperCase();
        // if (!/^[0-9]{0,2}[A-Z]{0,5}[0-9]{0,4}[A-Z]{0,1}[1-9A-Z]{0,1}Z?[0-9A-Z]{0,1}$/.test(processedValue) || processedValue.length > 15) return;
        // } 
        else if (name === "panNo") {
            processedValue = value.toUpperCase();
            if (processedValue.length > 10) return;
        }
        else if (name === "pincode") {
            processedValue = value.replace(/\D/g, "").slice(0, 6);
        }

        if (customerInfoError[name as keyof CustomerInfoError]) {
            setCustomerInfoError((prev) => ({ ...prev, [name]: "" }));
        }

        const updated = { ...customerInfo, [name]: processedValue };
        setCustomerInfo(updated);
        onUpdate(updated);
    };

    const handleBlur = (
        e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        validateField(name, value);
    };

    const handleCustomerSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchCustomer(e.target.value);
    };

    const handleSelectCustomerDetails = async (data: CustomerInfo) => {
        if (data._id) {
            const cached = getCachedCustomer(data._id);
            if (cached) {
                setCustomerInfo(cached);
                onUpdate(cached);
                setShowDropdown(false);
                setSearchCustomer("");
                return;
            }

            try {
                setSearchCustomerLoading(true);
                const token = Cookies.get("CBO-Token");
                const res = await axios.get(`${BACKEND_URL}/customers/${data._id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (res.data.success && res.data.data) {
                    const c = res.data.data;
                    const contact = c.contactPersons && c.contactPersons.length > 0 ? c.contactPersons[0] : null;

                    const fullData: CustomerInfo = {
                        ...c,
                        _id: c._id,
                        name: c.name || data.name || "",
                        contactPerson: contact?.name || data.contactPerson || "",
                        phone: contact?.phone || data.phone || "",
                        email: contact?.email || data.email || "",
                        address: c.address || data.address || "",
                        pincode: c.pincode || data.pincode || "",
                        gstin: c.gstin || data.gstin || "",
                        panNo: c.panNo || data.panNo || "",
                        drugLicenseNo: c.drugLicenseNo || data.drugLicenseNo || "",
                        warehouseId: c.warehouseId || data.warehouseId,
                    };

                    setCachedCustomer(data._id, fullData);
                    setCustomerInfo(fullData);
                    onUpdate(fullData);
                    setShowDropdown(false);
                    setSearchCustomer("");
                    return;
                }
            } catch (err) {
                console.error("Error fetching full customer details:", err);
            } finally {
                setSearchCustomerLoading(false);
            }
        }

        // Map first contact person to flat fields if available
        const contact = data.contactPersons && data.contactPersons.length > 0 ? data.contactPersons[0] : null;

        const mappedData: CustomerInfo = {
            ...data,
            _id: data._id,
            contactPerson: contact?.name || data.contactPerson || "",
            phone: contact?.phone || data.phone || "",
            email: contact?.email || data.email || "",
            warehouseId: data.warehouseId,
        };

        setCustomerInfo(mappedData);
        onUpdate(mappedData);
        setCustomerDetails(allCustomers);
        setSearchCustomer("");
        setShowDropdown(false);
        setCustomerInfoError({
            name: "",
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
            pincode:"",
            gstin: "",
            drugLicenseNo: "",
            panNo: "",
        });
    };

    /* ---------- Fill Dummy Data ---------- */
    const fillDummyData = () => {
        const dummyData: CustomerInfo = {
            name: "City General Hospital",
            contactPerson: "Dr. Priya Sharma",
            email: "priya.sharma@cityhospital.com",
            phone: "+91-9876543210",
            address: "456, Medical District, Sector 21, Delhi, NCR - 110001",
            pincode: "110001",
            gstin: "07ABCDE1234F2Z5",
            drugLicenseNo: "DL-MH-2023-005678",
            panNo: "ABCDE1234F",
        };
        setCustomerInfo(dummyData);
        onUpdate(dummyData);
        setCustomerInfoError({
            name: "",
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
            pincode: "",
            gstin: "",
            drugLicenseNo: "",
            panNo: "",
        });
    };

    const validateField = (name: string, value: string) => {
        let error = "";

        switch (name) {
            case "name":
                if (!value.trim()) {
                    error = "Customer name is required";
                } else if (value.trim().length < 3) {
                    error = "Customer name must be at least 3 characters";
                } else if (value.trim().length > 100) {
                    error = "Customer name must not exceed 100 characters";
                } else if (!/^[a-zA-Z0-9\s&.,-]+$/.test(value.trim())) {
                    error = "Customer name contains invalid characters";
                }
                break;
            case "contactPerson":
                if (value.trim()) {
                    if (value.trim().length < 2) {
                        error = "Contact person name must be at least 2 characters";
                    } else if (value.trim().length > 50) {
                        error = "Contact person name must not exceed 50 characters";
                    } else if (!/^[a-zA-Z\s.]+$/.test(value.trim())) {
                        error = "Contact person name can only contain letters, spaces and dots";
                    }
                }
                break;
            case "email":
                if (value.trim()) {
                    if (value.trim().length < 3) {
                        error = "Email must be at least 3 characters";
                    } else if (value.trim().length > 100) {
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
            //     if (value.trim()) {
            //         if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.trim())) {
            //             error = "Invalid GSTIN format (e.g., 27ABCDE1234F2Z5)";
            //         }
            //     }
            //     break;
            case "drugLicenseNo":
                if (value.trim() && value.trim().length < 5) {
                    error = "Drug License No must be at least 5 characters";
                }
                break;
            case "panNo":
                if (value.trim()) {
                    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.trim())) {
                        error = "Invalid PAN format";
                    }
                }
                break;
        }

        setCustomerInfoError((prev) => ({ ...prev, [name]: error }));
        return error === "";
    };

    /* ---------- Expose validate() and fillDummyData to parent ---------- */
    useImperativeHandle(ref, () => ({
        validate: () => {
            let valid = true;

            for (const field of customerFields) {
                const name = field.name;
                const value = customerInfo[name];
                const isValid = validateField(name, value ?? "");

                if (!isValid && valid) {
                    field.ref.current?.focus();
                    valid = false;
                }
            }

            // Removed GSTIN/PAN mandatory check
            // Removed Phone/Email mandatory check

            return valid;
        },
        fillDummyData: () => {
            fillDummyData();
        },
    }));

    return (
        <div className="w-full p-3">
            {/* Customer Header with Integrated Search */}
            <div className="w-full mb-3 bg-slate-600 dark:bg-slate-700 px-3 py-1.5 text-base rounded-md text-white font-medium shadow-sm flex justify-between items-center">
                <span>Customer Details</span>

                {/* Search Bar inside Header */}
                <div className="relative w-1/2 md:w-1/3" ref={dropdownRef}>
                    <div className="flex gap-2 items-center flex-1 border text-sm focus-within:ring-2 focus-within:ring-green-500 px-3 py-1 rounded-md bg-white text-gray-800">
                        <IoSearch className="text-gray-500" size={16} />
                        <input
                            type="text"
                            className="w-full text-sm focus:outline-none bg-transparent placeholder-gray-500"
                            placeholder="Search or select customer..."
                            onChange={handleCustomerSearch}
                            onFocus={() => setShowDropdown(true)}
                            value={searchCustomer}
                        />
                        <div className="w-4 h-4">{searchCustomerLoading && <Spinner />}</div>
                    </div>

                    {/* Search Results Dropdown */}
                    {showDropdown && customerDetails?.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50">
                            {customerDetails.map((c, i) => (
                                <button
                                    type="button"
                                    className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/30 text-gray-800 dark:text-gray-100 transition-colors duration-150 border-b border-gray-100 dark:border-gray-800 last:border-b-0"
                                    key={i}
                                    onClick={() => handleSelectCustomerDetails(c)}
                                >
                                    <MdLocalPharmacy className="text-green-600 dark:text-green-400 flex-shrink-0" size={18} />
                                    <span className="truncate font-medium">{c.name}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Error Dropdown */}
                    {showDropdown && customerDetailsError && (
                        <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-md shadow-lg z-50 text-center text-sm flex items-center justify-center gap-1">
                            <IoMdSad size={16} /> {customerDetailsError}
                        </div>
                    )}
                </div>
            </div>

            <div className={`w-full grid grid-cols-1 md:grid-cols-3 gap-3 transition-opacity duration-300 ${!scenario ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                {customerFields.map((field) => (
                    <div
                        key={field.name}
                        className={`${field.name === "address" ? "md:row-span-2" : ""}`}
                    >
                        <Label required={field.required ?? false}>
                            {field.icon}
                            {field.label}
                        </Label>
                        {field.name === "address" ? (
                            <Textarea
                                ref={field.ref as React.Ref<HTMLTextAreaElement>}
                                name={field.name}
                                id={field.name}
                                placeholder={field.placeholder}
                                value={customerInfo[field.name]}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                resize={false}
                                maxLength={250}
                                className={`h-28 px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${customerInfoError[field.name]
                                    ? "border-red-500 focus:ring-red-500"
                                    : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                                    }`}
                                hint={customerInfoError[field.name]}
                                error={Boolean(customerInfoError[field.name])}
                            />
                        ) : (
                            <Input
                                ref={field.ref}
                                type={field.type}
                                name={field.name}
                                id={field.name}
                                placeholder={field.placeholder}
                                value={customerInfo[field.name]}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                maxLength={(field as any).maxLength}
                                pattern={(field as any).pattern}
                                title={(field as any).title}
                                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${customerInfoError[field.name]
                                    ? "border-red-500 focus:ring-red-500"
                                    : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                                    }`}
                                hint={customerInfoError[field.name]}
                                error={Boolean(customerInfoError[field.name])}
                            />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
});

export default CustomerData;
