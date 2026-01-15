import React, {
    useRef,
    useState,
    useImperativeHandle,
    forwardRef,
    useEffect,
} from "react";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Textarea from "../form/input/TextArea";

/* ---------- Icons ---------- */
import { BiSolidUserCircle } from "react-icons/bi";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

/* ---------- Interfaces ---------- */
interface DeliveryInfo {
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
}

interface DeliveryInfoError {
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
}

interface Props {
    onUpdate: (data: DeliveryInfo) => void;
    initialData?: DeliveryInfo;
    customerData?: DeliveryInfo;
}

const DeliveryData = forwardRef(({ onUpdate, initialData, customerData }: Props, ref) => {
    /* ---------- Refs ---------- */
    const contactRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const phoneRef = useRef<HTMLInputElement>(null);
    const addressRef = useRef<HTMLTextAreaElement>(null);

    /* ---------- States ---------- */
    const [isOpen, setIsOpen] = useState(false);
    const [isSameAsCustomer, setIsSameAsCustomer] = useState(true);

    const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>(initialData || {
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
    });

    const [deliveryInfoError, setDeliveryInfoError] = useState<DeliveryInfoError>({
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
    });

    /* ---------- Sync with Customer Data if "Same as Customer" is checked ---------- */
    useEffect(() => {
        if (isSameAsCustomer && customerData) {
            const updated = {
                contactPerson: customerData.contactPerson || "",
                email: customerData.email || "",
                phone: customerData.phone || "",
                address: customerData.address || "",
            };

            // Prevent infinite loop: Only update if data is actually different
            if (
                updated.contactPerson !== deliveryInfo.contactPerson ||
                updated.email !== deliveryInfo.email ||
                updated.phone !== deliveryInfo.phone ||
                updated.address !== deliveryInfo.address
            ) {
                setDeliveryInfo(updated);
                onUpdate(updated);
            }
        }
    }, [isSameAsCustomer, customerData, deliveryInfo]);

    /* ---------- Handlers ---------- */
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        if (name === "phone") {
            if (!/^(\+91[-\s]?)?[0-9]*$/.test(value) || value.length > 13) return;
        }

        if (deliveryInfoError[name as keyof DeliveryInfoError]) {
            setDeliveryInfoError((prev) => ({ ...prev, [name]: "" }));
        }

        const updated = { ...deliveryInfo, [name]: value };
        setDeliveryInfo(updated);
        onUpdate(updated);

        // If user manually changes something, uncheck "Same as Customer"
        if (isSameAsCustomer) {
            setIsSameAsCustomer(false);
        }
    };

    const handleBlur = (
        e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        validateField(name, value);
    };

    const validateField = (name: string, value: string) => {
        let error = "";
        switch (name) {
            case "contactPerson":
                if (!value.trim()) error = "Contact person is required";
                else if (value.trim().length < 2) error = "Min 2 characters required";
                break;
            case "email":
                if (value.trim()) {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Invalid email format";
                } else if (!deliveryInfo.phone?.trim()) {
                    error = "Either Phone or Email is required";
                }
                break;
            case "phone":
                if (value.trim()) {
                    if (!/^(\+91[-\s]?)?[6-9][0-9]{9}$/.test(value.trim())) error = "Invalid Indian mobile number";
                } else if (!deliveryInfo.email?.trim()) {
                    error = "Either Phone or Email is required";
                }
                break;
            case "address":
                if (!value.trim()) error = "Address is required";
                break;
        }
        setDeliveryInfoErrorProp(name, error);
        return error === "";
    };

    const setDeliveryInfoErrorProp = (name: string, error: string) => {
        setDeliveryInfoError((prev) => ({ ...prev, [name]: error }));
    };

    /* ---------- Expose validate to parent ---------- */
    useImperativeHandle(ref, () => ({
        validate: () => {
            let valid = true;
            const fields: (keyof DeliveryInfo)[] = ["contactPerson", "phone", "address"];

            for (const name of fields) {
                const isValid = validateField(name, deliveryInfo[name]);
                if (!isValid) valid = false;
            }

            // Additional check: Ensure at least one of Phone or Email is provided
            if (!deliveryInfo.phone?.trim() && !deliveryInfo.email?.trim()) {
                setDeliveryInfoError((prev) => ({
                    ...prev,
                    phone: "Either Phone or Email is required",
                    email: "Either Phone or Email is required",
                }));
                valid = false;
            }

            if (!valid && !isOpen) setIsOpen(true);
            return valid;
        },
    }));

    const deliveryFields = [
        {
            name: "contactPerson",
            label: "Contact Person",
            placeholder: "Enter contact person",
            type: "text",
            required: true,
            ref: contactRef,
            icon: <BiSolidUserCircle className="ml-0.5 dark:text-white/90 text-gray-800" size={18} />,
        },
        {
            name: "email",
            label: "Email",
            placeholder: "Enter email (Phone or Email required)",
            type: "email",
            required: false,
            ref: emailRef,
            icon: <MdEmail className="ml-0.5 dark:text-white/90 text-gray-800" size={18} />,
        },
        {
            name: "phone",
            label: "Phone Number",
            placeholder: "Enter phone (Phone or Email required)",
            type: "tel",
            required: false,
            ref: phoneRef,
            icon: <MdPhone className="ml-0.5 dark:text-white/90 text-gray-800" size={18} />,
        },
    ] as const;

    return (
        <div className="w-full p-3">
            <div
                className="w-full mb-3 bg-slate-500 dark:bg-slate-600 px-3 py-1.5 text-base rounded-md text-white font-medium shadow-sm flex justify-between items-center cursor-pointer hover:bg-slate-600 dark:hover:bg-slate-700 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-2">
                    <span>Delivery Address</span>
                </div>
                <div className="flex items-center gap-4">
                    <div
                        className="flex items-center gap-2 bg-white/10 px-2 py-0.5 rounded text-xs hover:bg-white/20 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsSameAsCustomer(!isSameAsCustomer);
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={isSameAsCustomer}
                            onChange={() => { }} // Handled by div click
                            className="w-3 h-3 accent-green-500"
                        />
                        <span>Same as Customer</span>
                    </div>
                    {isOpen ? <FiChevronUp /> : <FiChevronDown />}
                </div>
            </div>

            {isOpen && (
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 animate-fadeIn">
                    {deliveryFields.map((field) => (
                        <div key={field.name}>
                            <Label required={field.required}>
                                {field.icon}
                                {field.label}
                            </Label>
                            <Input
                                ref={field.ref}
                                type={field.type}
                                name={field.name}
                                placeholder={field.placeholder}
                                value={deliveryInfo[field.name]}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className={`px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${deliveryInfoError[field.name]
                                    ? "border-red-500 focus:ring-red-500"
                                    : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                                    }`}
                                hint={deliveryInfoError[field.name]}
                                error={Boolean(deliveryInfoError[field.name])}
                            />
                        </div>
                    ))}
                    <div className="md:col-span-3">
                        <Label required={true}>
                            <MdLocationOn className="ml-0.5 dark:text-white/90 text-gray-800" size={18} />
                            Delivery Address
                        </Label>
                        <Textarea
                            ref={addressRef}
                            name="address"
                            placeholder="Enter detailed delivery address"
                            value={deliveryInfo.address}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            resize={false}
                            className={`h-20 px-3 py-1.5 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${deliveryInfoError.address
                                ? "border-red-500 focus:ring-red-500"
                                : "border-slate-200 dark:border-neutral-700 focus:ring-green-500 focus:border-green-500 dark:focus:border-green-500"
                                }`}
                            hint={deliveryInfoError.address}
                            error={Boolean(deliveryInfoError.address)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
});

export default DeliveryData;
