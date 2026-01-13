import { useRef, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

/* ---------- Components ---------- */
import PageBreadcrumb from "../../../components/common/PageBreadCrumb";
import PageMeta from "../../../components/common/PageMeta";
import SellInvoiceData from "../../../components/SellInvoiceComp/SellInvoiceData";
import CustomerData from "../../../components/SellInvoiceComp/CustomerData";
import DeliveryData from "../../../components/SellInvoiceComp/DeliveryData";
import SellMedicineData from "../../../components/SellInvoiceComp/SellMedicineData";

/* ---------- Server ---------- */
import { BACKEND_URL } from "../../../helper/BaseUrl";
import axios from "axios";

/* ---------- Storage ---------- */
import Cookies from "js-cookie";

/* ---------- Alert ---------- */
import Swal from "sweetalert2";

/* ---------- Interfaces ---------- */
export interface SellPayload {
    sellOrderNumber: string;
    warehouseId: string;
    type: string;
    sellDate: Date;
    customerInfo: {
        _id?: string;
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
        gstin?: string;
        drugLicenseNo?: string;
        panNo?: string;
    };
    deliveryInfo: {
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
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
        deliveryDate: string;
        isFromSearch?: boolean;
        batchNumber?: string;
        manufacturingDate?: string;
        expiryDate?: string;
        hsn?: string;
        itemCode?: string;
    }[];
    subtotal: number;
    taxRate?: number;
    taxAmount?: number;
    discountRate?: number;
    discountAmount?: number;
    finalAmount: number;
    paymentTerms: string;
    status: string;
}

const SellInvoice = () => {
    /* ---------- Router ---------- */
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editMode = searchParams.get('edit') === 'true';
    const sellId = searchParams.get('id');

    /* ---------- Refs ---------- */
    const invoiceRef = useRef<{ validate: () => boolean }>(null);
    const customerRef = useRef<{ validate: () => boolean; fillDummyData: () => void }>(null);
    const deliveryRef = useRef<{ validate: () => boolean }>(null);
    const medicineRef = useRef<{ validate: () => boolean }>(null);

    /* ---------- States ---------- */
    const [payload, setPayload] = useState<SellPayload>({
        sellOrderNumber: "",
        warehouseId: "",
        type: "",
        sellDate: new Date(),
        customerInfo: {
            name: "",
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
            gstin: "",
        },
        deliveryInfo: {
            contactPerson: "",
            email: "",
            phone: "",
            address: "",
        },
        items: [],
        subtotal: 0,
        taxRate: 0,
        taxAmount: 0,
        discountRate: 0,
        discountAmount: 0,
        finalAmount: 0,
        paymentTerms: "",
        status: "",
    });
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(false);

    /* ---------- Fetch Sell Data for Edit Mode ---------- */
    useEffect(() => {
        if (editMode && sellId) {
            setFetchingData(true);
            axios
                .get(`${BACKEND_URL}/sells/${sellId}`, {
                    headers: {
                        Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                    },
                })
                .then((res) => {
                    const sellData = res.data.data || res.data;
                    setPayload({
                        sellOrderNumber: sellData.invoiceNo || sellData.sellOrderNumber || "",
                        warehouseId: sellData.warehouseId?._id || sellData.warehouseId || "",
                        type: sellData.type || "Invoice",
                        sellDate: new Date(sellData.invoiceDate || sellData.sellDate || new Date()),
                        customerInfo: {
                            name: sellData.customerInfo?.name || "",
                            contactPerson: sellData.customerInfo?.contactPerson || "",
                            email: sellData.customerInfo?.email || "",
                            phone: sellData.customerInfo?.phone || "",
                            address: sellData.customerInfo?.address || "",
                            gstin: sellData.customerInfo?.gstin || "",
                            panNo: sellData.customerInfo?.panNo || "",
                            drugLicenseNo: sellData.customerInfo?.dlNo || "",
                        },
                        deliveryInfo: {
                            contactPerson: sellData.deliveryInfo?.contactPerson || "",
                            email: sellData.deliveryInfo?.email || "",
                            phone: sellData.deliveryInfo?.phone || "",
                            address: sellData.deliveryInfo?.address || "",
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
                            expiryDate: item.batchId?.expiryDate ? new Date(item.batchId.expiryDate).toISOString().split('T')[0] : "",
                            hsn: item.batchId?.hsnCode || item.productId?.hsnCode || "",
                            itemCode: item.batchId?.itemCode || "",
                            deliveryDate: new Date().toISOString().split('T')[0],
                        })),
                        subtotal: sellData.grossAmount || sellData.subtotal || 0,
                        taxRate: sellData.taxRate || 0,
                        taxAmount: sellData.totalGST || sellData.taxAmount || 0,
                        discountRate: sellData.discountRate || 0,
                        discountAmount: sellData.discountAmount || 0,
                        finalAmount: sellData.netAmount || sellData.finalAmount || 0,
                        paymentTerms: sellData.paymentTerms || "",
                        status: sellData.status || "",
                    });
                })
                .catch((err) => {
                    Swal.fire({
                        text:
                            err?.response?.data?.message ||
                            "Error while fetching sell data",
                        icon: "error",
                    });
                    navigate("/sell-history");
                })
                .finally(() => {
                    setFetchingData(false);
                });
        }
    }, [editMode, sellId]);

    /* ---------- Fetch Next SO Number for Create Mode ---------- */
    useEffect(() => {
        if (!editMode) {
            const fetchNextSO = async () => {
                try {
                    const res = await axios.get(`${BACKEND_URL}/sells/next-sell-number`, {
                        headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` }
                    });
                    if (res.data.success) {
                        setPayload(prev => ({ ...prev, sellOrderNumber: res.data.data }));
                    }
                } catch (err) {
                    console.error("Failed to fetch next SO number", err);
                }
            };
            fetchNextSO();
        }
    }, [editMode]);

    /* ---------- Save Sell Order & Generate Invoice ---------- */
    const handleSave = async () => {
        const isInvoiceValid = invoiceRef.current?.validate();
        const isCustomerValid = customerRef.current?.validate();
        const isDeliveryValid = deliveryRef.current?.validate();
        const isMedicineValid = medicineRef.current?.validate();

        if (
            isInvoiceValid &&
            isCustomerValid &&
            isDeliveryValid &&
            isMedicineValid &&
            payload?.items?.length > 0
        ) {
            Swal.fire({
                title: editMode ? "Do you want to update the sale?" : "Do you want to save the changes?",
                showCancelButton: true,
                confirmButtonText: editMode ? "Update" : "Save",
            }).then(async (result) => {
                if (result.isConfirmed) {
                    setLoading(true);

                    let finalCustomerId = payload.customerInfo._id;

                    // Automatic Customer Creation Logic
                    if (!finalCustomerId && payload.customerInfo.name) {
                        try {
                            // First, double check if customer exists by name and (GSTIN or PAN)
                            const checkRes = await axios.get(`${BACKEND_URL}/customers`, {
                                headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` }
                            });
                            const allCustomers = checkRes.data.data || checkRes.data.customers || [];

                            const existing = allCustomers.find((c: any) =>
                                c.name.toLowerCase() === payload.customerInfo.name.toLowerCase() &&
                                (
                                    (payload.customerInfo.gstin && c.gstin === payload.customerInfo.gstin) ||
                                    (payload.customerInfo.panNo && c.panNo === payload.customerInfo.panNo)
                                )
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
                                    cancelButtonText: "No, Continue Without Master"
                                });

                                if (confirmCreate.isConfirmed) {
                                    const createRes = await axios.post(`${BACKEND_URL}/customers`, {
                                        name: payload.customerInfo.name,
                                        address: payload.customerInfo.address,
                                        gstin: payload.customerInfo.gstin,
                                        panNo: payload.customerInfo.panNo,
                                        drugLicenseNo: payload.customerInfo.drugLicenseNo,
                                        contactPersons: [{
                                            name: payload.customerInfo.contactPerson,
                                            phone: payload.customerInfo.phone,
                                            email: payload.customerInfo.email
                                        }]
                                    }, {
                                        headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` }
                                    });
                                    if (createRes.data.success) {
                                        finalCustomerId = createRes.data.data?._id;
                                        Swal.fire("Success", "Customer created in master data", "success");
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
                        invoiceNo: payload.sellOrderNumber,
                        invoiceDate: new Date().toISOString(),
                        warehouseId: payload.warehouseId,
                        customerId: finalCustomerId, // Pass the ID if we have it
                        customerInfo: {
                            name: payload.customerInfo.name,
                            contactPerson: payload.customerInfo.contactPerson,
                            email: payload.customerInfo.email,
                            phone: payload.customerInfo.phone,
                            address: payload.customerInfo.address,
                            gstin: payload.customerInfo.gstin,
                            dlNo: payload.customerInfo.drugLicenseNo,
                            panNo: payload.customerInfo.panNo,
                        },
                        deliveryInfo: {
                            contactPerson: payload.deliveryInfo.contactPerson,
                            email: payload.deliveryInfo.email,
                            phone: payload.deliveryInfo.phone,
                            address: payload.deliveryInfo.address,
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
                            taxableAmount: (Number(item.sellPrice) || 0) * (Number(item.quantity) || 0),
                            totalAmount: Number(item.totalPrice) || 0,
                        })),
                        grossAmount: payload.items.reduce((acc, curr) => acc + ((Number(curr.sellPrice) || 0) * (Number(curr.quantity) || 0)), 0),
                        totalGST: payload.items.reduce((acc, curr) => acc + (Number(curr.gstAmount) || 0), 0),
                        netAmount: payload.finalAmount,
                        status: "CONFIRMED",
                    };

                    const apiUrl = editMode
                        ? `${BACKEND_URL}/sells/${sellId}`
                        : `${BACKEND_URL}/sells`;

                    const apiMethod = editMode ? axios.put : axios.post;

                    apiMethod(apiUrl, backendPayload, {
                        headers: {
                            Authorization: `Bearer ${Cookies.get("CBO-Token")}`,
                        },
                    })
                        .then(async (res) => {
                            Swal.fire({
                                text: res?.data?.message || (editMode ? "Sale updated successfully" : "Sale created successfully"),
                                icon: "success"
                            });

                            // Navigate back to sell history
                            setTimeout(() => {
                                // navigate("/sell-history");
                                window.location.href = "/sell-history";
                            }, 1000);
                        })
                        .catch((err) => {
                            Swal.fire({
                                text:
                                    err?.response?.data?.message ||
                                    `Error while ${editMode ? 'updating' : 'creating'} sale`,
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
            <PageMeta title="Sell Invoice | CBO - MANMED" description="" />
            <PageBreadcrumb pageTitle="Sell Invoice" />

            {fetchingData ? (
                <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-20">
                    <div className="flex justify-center items-center py-20">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">Loading sale data...</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                    {/* Heading */}
                    <div className="w-full bg-green-600 dark:text-gray-300 dark:bg-green-800 px-4 py-2 rounded-tl-lg rounded-tr-lg text-white flex justify-between items-center">
                        <span className="text-lg font-semibold dark:text-gray-100">
                            {editMode ? "Edit Sell Invoice" : "Create Sell Invoice"}
                        </span>
                    </div>

                    {/* Sell Invoice Data Form */}
                    <SellInvoiceData
                        ref={invoiceRef}
                        initialData={{
                            sellOrderNumber: payload.sellOrderNumber,
                            warehouseId: payload.warehouseId,
                            sellDate: new Date(payload.sellDate).toISOString().split('T')[0],
                        }}
                        onUpdate={(data) =>
                            setPayload((prev) => ({
                                ...prev,
                                sellOrderNumber: data.sellOrderNumber,
                                warehouseId: data.warehouseId,
                                sellDate: data.sellDate ? new Date(data.sellDate) : new Date(),
                            }))
                        }
                    />

                    {/* Customer Data Form */}
                    <CustomerData
                        ref={customerRef}
                        initialData={editMode && payload.customerInfo?.name ? payload.customerInfo : undefined}
                        onUpdate={(data) =>
                            setPayload((prev) => ({
                                ...prev,
                                customerInfo: data,
                            }))
                        }
                    />

                    {/* Delivery Data Form */}
                    <DeliveryData
                        ref={deliveryRef}
                        initialData={editMode && payload.deliveryInfo?.contactPerson ? payload.deliveryInfo : undefined}
                        customerData={{
                            contactPerson: payload.customerInfo.contactPerson,
                            email: payload.customerInfo.email,
                            phone: payload.customerInfo.phone,
                            address: payload.customerInfo.address,
                        }}
                        onUpdate={(data) =>
                            setPayload((prev) => ({
                                ...prev,
                                deliveryInfo: data,
                            }))
                        }
                    />

                    <hr className="border-slate-200 dark:border-neutral-700 my-1.5 mx-4" />

                    {/* Medicine Data Form */}
                    <SellMedicineData
                        ref={medicineRef}
                        loading={loading}
                        warehouseId={payload.warehouseId}
                        initialItems={payload.items?.length > 0 ? payload.items : undefined}
                        initialPaymentTerms={payload.paymentTerms ? payload.paymentTerms : undefined}
                        onUpdate={(data) =>
                            setPayload((prev) => ({
                                ...prev,
                                items: [...data.medicine],
                                ...data.checkout,
                            }))
                        }
                    />

                    <div className="flex justify-end m-4 gap-2">
                        <button
                            onClick={() => window.location.href = "/sell-history"}
                            className="bg-gray-600 text-white px-4 py-1.5 text-sm rounded-md hover:bg-gray-700 transition"
                        >
                            {editMode ? "Cancel" : "Back to History"}
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={payload.items.length === 0 || loading}
                            className={`bg-green-600 text-white px-4 py-1.5 text-sm rounded-md hover:bg-green-700 transition 
            ${payload.items.length === 0 || loading
                                    ? "cursor-not-allowed opacity-50"
                                    : "cursor-pointer opacity-100"
                                }
            `}
                        >
                            {loading
                                ? (editMode ? "Updating Invoice..." : "Saving Invoice...")
                                : (editMode ? "Update" : "Save")
                            }
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default SellInvoice;