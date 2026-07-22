import React, {
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
  useEffect,
  useMemo,
} from "react";
import axios from "axios";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedWarehouse, setCachedWarehouse, getCachedList, setCachedList } from "../../helper/sessionCache";
import Cookies from "js-cookie";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";

/* ---------- Icons ---------- */
import { RiUserFill } from "react-icons/ri";
import { BiSolidUserCircle } from "react-icons/bi";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { TbFileCertificate, TbMapPin } from "react-icons/tb";
import { AiFillSafetyCertificate } from "react-icons/ai";
import Textarea from "../form/input/TextArea";
import { FaWarehouse } from "react-icons/fa";

/* ---------- Interfaces ---------- */
interface DeliveryInfo {
  _id?: string; // warehouseId
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address: string;
  pincode: string;
  dlNo1: string;
  dlNo2?: string;
  gstin?: string;
  cin: string;
}

interface DeliveryInfoError {
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address: string;
  pincode: string;
  dlNo1: string;
  dlNo2?: string;
  gstin?: string;
  cin: string;
}

interface Props {
  onUpdate: (data: DeliveryInfo) => void;
  initialData?: DeliveryInfo;
  entryMode?: boolean;
  editEntryMode?: boolean;
}

const DeliveryData = forwardRef(({ onUpdate, initialData, entryMode, editEntryMode }: Props, ref) => {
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
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>(initialData || {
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
  });

  const [deliveryInfoError, setDeliveryInfoError] = useState<DeliveryInfoError>(
    {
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
    }
  );

  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [currentUserRole, setCurrentUserRole] = useState<string>("");

  const initializedRef = useRef(false);
  const initialDataString = useMemo(() => JSON.stringify(initialData), [initialData]);

  /* ---------- Fetch Warehouses ---------- */
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const token = Cookies.get("CBO-Token");
        const role = Cookies.get("CBO-Role");
        if (role) setCurrentUserRole(role);

        let assignedWhId = "";
        const assignedWhCookie = Cookies.get("CBO-AssignedWarehouse");
        if (assignedWhCookie) {
          try {
            const parsed = JSON.parse(assignedWhCookie);
            assignedWhId = parsed._id || parsed;
          } catch (e) {
            assignedWhId = assignedWhCookie;
          }
        }

        const isSuperAdmin = role?.toLowerCase() === "superadmin" || role?.toLowerCase() === "super_admin";

        // NON-SUPERADMIN: Fetch full warehouse details directly for assigned warehouse
        if (!isSuperAdmin && assignedWhId) {
          let fullWh = getCachedWarehouse(assignedWhId);
          if (!fullWh) {
            const res = await axios.get(`${BACKEND_URL}/warehouses/${assignedWhId}?excludeBank=true`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            fullWh = res.data.data || res.data;
            if (fullWh) setCachedWarehouse(assignedWhId, fullWh);
          }

          if (fullWh) {
            setWarehouses([fullWh]);
            if (!initialData || !initialData.name) {
              let primaryContact = { name: "", email: "", phone: "" };
              if (fullWh.contacts && fullWh.contacts.length > 0) {
                primaryContact = fullWh.contacts.find((c: any) => c.isDefault) || fullWh.contacts[0];
              }

              const newData: DeliveryInfo = {
                _id: fullWh._id,
                name: fullWh.name,
                address: fullWh.address || "",
                pincode: fullWh.pincode || "",
                contactPerson: primaryContact.name || fullWh.contactPerson || "",
                email: primaryContact.email || fullWh.email || "",
                phone: primaryContact.phone || fullWh.phone || "",
                gstin: fullWh.gstin || "",
                dlNo1: fullWh.dlNo1 || "",
                dlNo2: fullWh.dlNo2 || "",
                cin: fullWh.cin || "",
              };
              setDeliveryInfo(newData);
              onUpdate(newData);
            }
          }
          return;
        }

        // SUPERADMIN: Fetch lightweight names list for dropdown
        let whList = getCachedList("warehouses_namesOnly");
        if (!whList) {
          const res = await axios.get(`${BACKEND_URL}/warehouses?namesOnly=true`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          whList = res.data.data || res.data || [];
          setCachedList("warehouses_namesOnly", whList);
        }
        setWarehouses(whList);

        if (!initialData || !initialData.name) {
          const targetId = assignedWhId || (whList[0]?._id);
          if (targetId) {
            let fullWh = getCachedWarehouse(targetId);
            if (!fullWh) {
              const fullRes = await axios.get(`${BACKEND_URL}/warehouses/${targetId}?excludeBank=true`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              fullWh = fullRes.data.data || fullRes.data;
              if (fullWh) setCachedWarehouse(targetId, fullWh);
            }

            if (fullWh) {
              let primaryContact = { name: "", email: "", phone: "" };
              if (fullWh.contacts && fullWh.contacts.length > 0) {
                primaryContact = fullWh.contacts.find((c: any) => c.isDefault) || fullWh.contacts[0];
              }

              const newData: DeliveryInfo = {
                _id: fullWh._id,
                name: fullWh.name,
                address: fullWh.address || "",
                pincode: fullWh.pincode || "",
                contactPerson: primaryContact.name || fullWh.contactPerson || "",
                email: primaryContact.email || fullWh.email || "",
                phone: primaryContact.phone || fullWh.phone || "",
                gstin: fullWh.gstin || "",
                dlNo1: fullWh.dlNo1 || "",
                dlNo2: fullWh.dlNo2 || "",
                cin: fullWh.cin || "",
              };
              setDeliveryInfo(newData);
              onUpdate(newData);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch warehouses", err);
      }
    };
    fetchWarehouses();
  }, []);

  /* ---------- Update state when initialData changes ---------- */
  useEffect(() => {
    if (initialData && !initializedRef.current) {
      setDeliveryInfo(initialData);
      onUpdate(initialData);
      initializedRef.current = true;
    } else if (initialData && initializedRef.current && initialDataString !== JSON.stringify(deliveryInfo)) {
      setDeliveryInfo(initialData);
    }
  }, [initialDataString]);

  /* ---------- Input Config ---------- */
  // ... (Same Config)
  const deliveryFields = [
    {
      name: "name",
      label: "Name",
      placeholder: "Enter delivery name",
      type: "text",
      required: true,
      ref: nameRef,
      maxLength: 100,
      pattern: "[a-zA-Z0-9\\s&.,-]{3,100}",
      title: "Delivery name must be 3-100 characters",
      icon: <RiUserFill className="ml-0.5" size={18} />,
    },
    // ... other fields kept same logic as before but shortened for brevity in this thinking step. 
    // I will include ALL fields in the actual write_to_file.
    {
      name: "contactPerson",
      label: "Contact Person",
      placeholder: "Enter contact person name",
      type: "text",
      required: true,
      ref: contactRef,
      maxLength: 50,
      pattern: "[a-zA-Z\\s.]{3,50}",
      title: "Contact person name must be 3-50 characters",
      icon: <BiSolidUserCircle className="ml-0.5" size={18} />,
    },
    {
      name: "email",
      label: "Email",
      placeholder: "Enter delivery email (multiple allowed)",
      type: "text",
      required: true,
      ref: emailRef,
      maxLength: 250,
      title: "Enter email address(es)",
      icon: <MdEmail className="ml-0.5" size={18} />,
    },
    {
      name: "phone",
      label: "Phone Number",
      placeholder: "Enter phone number (multiple allowed)",
      type: "text",
      required: true,
      ref: phoneRef,
      maxLength: 250,
      title: "Enter phone number(s)",
      icon: <MdPhone className="ml-0.5" size={18} />,
    },
    {
      name: "dlNo1",
      label: "Drug Licence (DL) 1",
      placeholder: "Enter DL No.",
      type: "text",
      required: true,
      maxLength: 50,
      pattern: "[A-Z0-9\\-\\/\\.\\s]{3,50}",
      title: "Drug Licence format",
      ref: dlNoRef,
      icon: <AiFillSafetyCertificate className="ml-0.5" size={18} />,
    },
    {
      name: "dlNo2",
      label: "Drug Licence (DL) 2",
      placeholder: "Enter DL No.",
      type: "text",
      required: true,
      maxLength: 50,
      pattern: "[A-Z0-9\\-\\/\\.\\s]{3,50}",
      title: "Drug Licence format",
      ref: dlNoRef,
      icon: <AiFillSafetyCertificate className="ml-0.5" size={18} />,
    },
    {
      name: "address",
      label: "Address",
      placeholder: "Enter delivery address",
      type: "text",
      required: true,
      ref: addressRef,
      icon: <MdLocationOn className="ml-0.5" size={18} />,
    },
    {
      name: "gstin",
      label: "GSTIN",
      placeholder: "Enter GSTIN",
      type: "text",
      required: true,
      ref: gstinRef,
      maxLength: 15,
      pattern: "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}",
      title: "GSTIN must be 15 characters",
      icon: <TbFileCertificate className="ml-0.5" size={18} />,
    },
    {
      name: "cin",
      label: "CIN",
      placeholder: "Enter CIN",
      type: "text",
      required: true,
      ref: cinRef,
      maxLength: 21,
      pattern: "[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}",
      title: "CIN must be 21 characters",
      icon: <TbFileCertificate className="ml-0.5" size={18} />,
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
        className="ml-0.5 dark:text-white/9text-gray-800"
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
    // same validation logic ...
    let processedValue = value;
    if (name === "phone") {
      // Relaxed validation: Allow digits, commas, spaces, hyphens, plus
      // if (!/^[\d,\s\-+]*$/.test(value) || value.length > 250) return;
      // Actually, removing strict restriction entirely to allow pasting multiple numbers easily
      if (value.length > 250) return;
    } else if (name === "gstin") {
      processedValue = value.toUpperCase();
      if (!/^[0-9]{0,2}[A-Z]{0,5}[0-9]{0,4}[A-Z]{0,1}[1-9A-Z]{0,1}Z?[0-9A-Z]{0,1}$/.test(processedValue) || processedValue.length > 15) return;
    } else if (name === "cin") {
      processedValue = value.toUpperCase();
      if (!/^[A-Z]{0,1}[0-9]{0,5}[A-Z]{0,2}[0-9]{0,4}[A-Z]{0,3}[0-9]{0,6}$/.test(processedValue) || processedValue.length > 21) return;
    } else if (name === "dlNo1" || name === "dlNo2") {
      processedValue = value.toUpperCase();
      if (!/^[A-Z0-9\-\/\.\s]*$/.test(processedValue) || processedValue.length > 50) return;
    } else if (name === "pincode") {
      processedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (deliveryInfoError[name as keyof DeliveryInfoError]) {
      setDeliveryInfoError((prev) => ({ ...prev, [name]: "" }));
    }

    const updated = { ...deliveryInfo, [name]: processedValue };
    setDeliveryInfo(updated);
    onUpdate(updated);
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleSelectWarehouse = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const warehouseId = e.target.value;
    if (!warehouseId) return;

    const cached = getCachedWarehouse(warehouseId);
    if (cached) {
      setDeliveryInfo(cached);
      onUpdate(cached);
      setDeliveryInfoError({
        name: "", contactPerson: "", email: "", phone: "", address: "", pincode:"", dlNo1: "", dlNo2: "", gstin: "", cin: ""
      });
      return;
    }

    try {
      const token = Cookies.get("CBO-Token");
      const res = await axios.get(`${BACKEND_URL}/warehouses/${warehouseId}?excludeBank=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const warehouse = res.data.data || res.data;
      if (warehouse) {
        let primaryContact = { name: "", email: "", phone: "" };
        if (warehouse.contacts && warehouse.contacts.length > 0) {
          primaryContact = warehouse.contacts.find((c: any) => c.isDefault) || warehouse.contacts[0];
        }

        const newData: DeliveryInfo = {
          _id: warehouse._id,
          name: warehouse.name,
          address: warehouse.address || "",
          pincode: warehouse.pincode || "",
          contactPerson: primaryContact.name || warehouse.contactPerson || "",
          email: primaryContact.email || warehouse.email || "",
          phone: primaryContact.phone || warehouse.phone || "",
          gstin: warehouse.gstin || "",
          dlNo1: warehouse.dlNo1 || "",
          dlNo2: warehouse.dlNo2 || "",
          cin: warehouse.cin || ""
        };
        setCachedWarehouse(warehouseId, newData);
        setDeliveryInfo(newData);
        onUpdate(newData);
        setDeliveryInfoError({
          name: "", contactPerson: "", email: "", phone: "", address: "", pincode:"", dlNo1: "", dlNo2: "", gstin: "", cin: ""
        });
      }
    } catch (err) {
      console.error("Error fetching full warehouse details:", err);
    }
  };

  const validateField = (name: string, value: string) => {
    //  const validateField = (name: string, value: string) => {
    if (deliveryFields.find((f) => f.name === name)?.required && !value.trim()) {
      setDeliveryInfoError((prev) => ({
        ...prev,
        [name]: `${deliveryFields.find((f) => f.name === name)?.label} is required`,
      }));
      return false;
    }

    let error = "";
    switch (name) {
      case "name":
        if (!value.trim()) error = "Delivery name is required";
        else if (value.length < 3) error = "Name must be at least 3 chars";
        break;
      case "contactPerson":
        if (!value.trim()) error = "Contact Person is required";
        else if (value.length < 3) error = "Name must be at least 3 chars";
        break;
      case "email":
        if (!value.trim()) error = "Email is required";
        // Removed strict regex to allow multiple emails
        break;
      case "phone":
        if (!value.trim()) error = "Phone is required";
        // Removed strict regex to allow multiple phones
        break;
      case "gstin":
        if (!value.trim()) error = "GSTIN is required";
        else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value.trim())) error = "Invalid GSTIN";
        break;
      case "address":
        if (!value.trim()) error = "Address is required";
        break;
      case "dlNo1":
        if (!value.trim()) error = "DL 1 is required";
        break;
      case "dlNo2":
        if (!value.trim()) error = "DL 2 is required";
        break;
      case "cin":
        if (!value.trim()) error = "CIN is required";
        break;
      case "pincode":
        if (!value.trim()) {
          error = "Pincode is required";
        } else if (!/^\d{6}$/.test(value.trim())) {
          error = "Pincode must be exactly 6 digits";
        }
        break;
    }
    setDeliveryInfoError((prev) => ({ ...prev, [name]: error }));
    return error === "";
  };

  /* ---------- Fill Dummy Data ---------- */
  const fillDummyData = () => {
    // same dummy data
    const dummyData: DeliveryInfo = {
      name: "XYZ Medical Store",
      contactPerson: "Amit Sharma",
      email: "amit.sharma@xyz.com",
      phone: "9876543210",
      address: "123 Street",
      pincode: "201453",
      dlNo1: "ABC01D2025UP123456",
      dlNo2: "",
      gstin: "27ABCDE1234F1Z5",
      cin: "U12345MH2021PLC123456"
    }
    setDeliveryInfo(dummyData);
    onUpdate(dummyData);
  };

  /* ---------- Expose validate() and fillDummyData to parent ---------- */
  useImperativeHandle(ref, () => ({
    validate: () => {
      // same loop
      let valid = true;
      for (const field of deliveryFields) {
        const name = field.name;
        const value = deliveryInfo[name as keyof DeliveryInfo];
        const isValid = validateField(name, String(value ?? "")); // Cast to string
        if (!isValid && valid) {
          field.ref.current?.focus();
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
      {/* Search/Select Warehouse */}
      <div className="w-full mb-3 bg-gradient-to-r from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 px-3 py-1.5 text-base rounded-md text-white font-medium shadow-sm flex justify-between items-center">
        <span>Delivery Details</span>

        {/* Warehouse Dropdown */}
        {!entryMode && !editEntryMode && currentUserRole === "SUPER_ADMIN" && (
          <div className="flex items-center gap-2">
            <FaWarehouse size={16} />
            <select
              className="text-sm rounded px-2 py-1 text-slate-800 bg-white focus:outline-none"
              onChange={handleSelectWarehouse}
              value={deliveryInfo._id || ""}
            >
              <option value="">Select Warehouse/Branch</option>
              {warehouses.map(w => (
                <option key={w._id} value={w._id}>{w.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
        {deliveryFields.map((field) => (
          // ... fields
          <div key={field.name} className={field.name === "address" ? "md:row-span-2 col-span-2" : ""}>
            <Label required={field.required}>{field.icon} {field.label}</Label>
            {field.name === "address" ? (
              <Textarea
                ref={field.ref as any}
                name={field.name}
                placeholder={field.placeholder}
                value={deliveryInfo[field.name as keyof DeliveryInfo] as string}
                onChange={handleChange}
                onBlur={handleBlur}
                readOnly={entryMode || editEntryMode}
                disabled={entryMode || editEntryMode}
                hint={deliveryInfoError[field.name as keyof DeliveryInfoError]}
                error={Boolean(deliveryInfoError[field.name as keyof DeliveryInfoError])}
                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 w-full ${(entryMode || editEntryMode) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} ${deliveryInfoError[field.name as keyof DeliveryInfoError]
                  ? "border border-red-500 focus:ring-red-500"
                  : "border border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                  }`}
              />
            ) : (
              <Input
                ref={field.ref}
                name={field.name}
                placeholder={field.placeholder}
                value={deliveryInfo[field.name as keyof DeliveryInfo] as string}
                onChange={handleChange}
                onBlur={handleBlur}
                readOnly={entryMode || editEntryMode}
                disabled={entryMode || editEntryMode}
                hint={deliveryInfoError[field.name as keyof DeliveryInfoError]}
                error={Boolean(deliveryInfoError[field.name as keyof DeliveryInfoError])}
                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 ${(entryMode || editEntryMode) ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : "bg-white dark:bg-gray-950"} ${deliveryInfoError[field.name as keyof DeliveryInfoError]
                  ? "border border-red-500 focus:ring-red-500"
                  : "border border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                  }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

export default DeliveryData;
