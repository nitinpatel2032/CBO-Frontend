import React from 'react';
import { Modal, SectionCard, Button, Badge } from '../common';

interface SellItem {
    productId: {
        _id: string;
        brandName: string;
        genericName?: string;
        packSize?: string;
    } | string;
    batchId?: {
        _id: string;
        batchNo: string;
        hsnCode?: string;
        expiryDate?: string;
        itemCode?: string;
        manufacturingDate?: string;
    } | string;
    quantity: number;
    mrp: number;
    salePrice: number;
    gstPercent: number;
    gstAmount: number;
    totalAmount: number;
    freeQuantity?: number;
    _id: string;
}

interface CustomerInfo {
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    pincode?: string;
    gstin: string;
    panNo?: string;
    dlNo?: string;
}

interface WarehouseInfo {
    _id: string;
    name: string;
    address?: string;
}

interface Sell {
    _id: string;
    invoiceNo: string;
    invoiceDate: string;
    netAmount: number;
    grossAmount: number;
    totalGST: number;
    warehouseId: WarehouseInfo | string;
    customerId?: any;
    customerInfo: CustomerInfo;
    items?: SellItem[];
    itemCount?: number;
    status: string;
    paymentTerms?: string;
    createdAt: string;
    updatedAt: string;

    // Legacy
    billNumber?: string;
    sellOrderNumber?: string;
    type?: string;
    billDate?: string;
    sellDate?: string;
    finalAmount?: number;
    paymentMethod?: string;
    paymentStatus?: string;
}

interface Props {
    sell: Sell;
    onClose: () => void;
    onEdit: (sell: Sell) => void;
}

const SellModal: React.FC<Props> = ({ sell, onClose, onEdit }) => {
    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "-";
        return new Date(dateString)
            .toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            })
            .replace(/\//g, "-");
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    };

    const calculatedTotalGST = (sell.items || []).reduce((acc, item) => {
        const itemGST = (item.salePrice * item.quantity * item.gstPercent) / 100;
        return acc + itemGST;
    }, 0);

    const cust = {
        name: sell.customerInfo?.name || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.name : "") || "N/A",
        contactPerson: sell.customerInfo?.contactPerson || "",
        phone: sell.customerInfo?.phone || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.phone : "") || "",
        email: sell.customerInfo?.email || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.email : "") || "",
        gstin: sell.customerInfo?.gstin || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.gstin : "") || "",
        panNo: sell.customerInfo?.panNo || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.panNo : "") || "",
        dlNo: sell.customerInfo?.dlNo || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.drugLicenseNo : "") || "",
        address: sell.customerInfo?.address || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.address : "") || "",
        pincode: sell.customerInfo?.pincode || (typeof sell.customerId === 'object' ? (sell.customerId as any)?.pincode : "") || "",
    };

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            title="Sale Details"
            headerColor="emerald"
            size="5xl"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Close
                    </Button>
                    <Button
                        variant="success"
                        onClick={() => {
                            onClose();
                            onEdit(sell);
                        }}
                    >
                        Edit Sale
                    </Button>
                </>
            }
        >
            {/* Sale Information */}
            <SectionCard
                title="Sale Information"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                }
                iconColor="green"
            >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            Invoice No
                        </label>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 break-all font-mono">
                            {sell.invoiceNo || sell.billNumber || sell.sellOrderNumber}
                        </p>
                    </div>
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            Invoice Date
                        </label>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                            {formatDate(sell.invoiceDate || sell.billDate || sell.sellDate)}
                        </p>
                    </div>
                    {typeof sell.warehouseId === 'object' && (
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm md:col-span-2">
                            <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                                Warehouse
                            </label>
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {sell.warehouseId.name}
                            </p>
                        </div>
                    )}
                </div>
            </SectionCard>

            {/* Customer Information */}
            <SectionCard
                title="Customer Information"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                }
                iconColor="green"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* Card 1: Name and Contact Person */}
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            Customer Details
                        </label>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {cust.name}
                        </p>
                    </div>

                    {/* Card 2: Contact Person */}
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            Contact Person
                        </label>
                        <div className="flex flex-col gap-1 mt-1">
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">{cust.contactPerson || "N/A"}</span>
                            </p>
                            {cust.phone && (
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1">
                                    <span>Phone:</span> {cust.phone}
                                </div>
                            )}
                            {cust.email && (
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1">
                                    <span>Email:</span> {cust.email}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Card 3: GSTIN & License Info */}
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            GSTIN & License Info
                        </label>
                        <div className="flex flex-col gap-1 mt-1">
                            {cust.gstin && (
                                <div className="text-xs">
                                    <span className="text-slate-500 dark:text-slate-400 mr-1">GSTIN:</span>
                                    <span className="font-mono text-slate-800 dark:text-slate-200">{cust.gstin}</span>
                                </div>
                            )}
                            {cust.panNo && (
                                <div className="text-xs">
                                    <span className="text-slate-500 dark:text-slate-400 mr-1">PAN:</span>
                                    <span className="font-mono text-slate-800 dark:text-slate-200">{cust.panNo}</span>
                                </div>
                            )}
                            {cust.dlNo && (
                                <div className="text-xs">
                                    <span className="text-slate-500 dark:text-slate-400 mr-1">DL No:</span>
                                    <span className="font-mono text-slate-800 dark:text-slate-200">{cust.dlNo}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Card 4: Address (Span full width) */}
                    <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/60 transition-all hover:shadow-sm col-span-1 md:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1 uppercase tracking-wider">
                            Address
                        </label>
                        <p className="text-sm text-slate-800 dark:text-slate-200">
                            {cust.address} {cust.pincode ? `- ${cust.pincode}` : ""}
                        </p>
                    </div>
                </div>
            </SectionCard>

            {/* Sale Items */}
            <SectionCard
                title="Sale Items"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                }
                iconColor="green"
                badge={`${sell.itemCount ?? sell.items?.length ?? 0} ${(sell.itemCount ?? sell.items?.length ?? 0) === 1 ? 'Item' : 'Items'}`}
                badgeColor="green"
            >
                <div className="overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Medicine
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Batch
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Item Code
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    HSN
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Pack
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Qty
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Free
                                </th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    MRP
                                </th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Price
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    GST
                                </th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                            {(sell.items || []).map((item, index) => {
                                const prod = typeof item.productId === 'object' ? item.productId : { brandName: 'Unknown', genericName: '', packSize: '-' };
                                const batch = typeof item.batchId === 'object' ? item.batchId : { batchNo: '-', hsnCode: '', expiryDate: '', itemCode: '', manufacturingDate: '' };
                                const rowTotal = item.quantity * item.salePrice * (1 + item.gstPercent / 100);

                                return (
                                    <tr key={item._id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-800/30' : ''}`}>
                                        <td className="px-3 py-2 text-sm">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">{prod.brandName}</div>
                                            {prod.genericName && (
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                                                    {prod.genericName}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">{batch.batchNo}</div>
                                            {batch.expiryDate && (
                                                <div className="text-xs text-red-500 mt-0.5">
                                                    Exp: {
                                                        /^\d{4}-\d{2}$/.test(batch.expiryDate)
                                                            ? (() => {
                                                                const [y, m] = batch.expiryDate.split('-');
                                                                return `${m}/${y}`;
                                                            })()
                                                            : new Date(batch.expiryDate).toLocaleDateString('en-GB')
                                                    }
                                                </div>
                                            )}
                                            {batch.manufacturingDate && (
                                                <div className="text-xs text-gray-500 mt-0.5">
                                                    Mfg: {new Date(batch.manufacturingDate).toLocaleDateString('en-GB')}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center text-gray-700 dark:text-gray-300">
                                            {batch.itemCode || (item as any).itemCode || "-"}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center text-gray-700 dark:text-gray-300">
                                            {batch.hsnCode || (prod as any).hsnCode || (item as any).hsn || (item as any).hsnCode || "-"}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <Badge variant="green" size="sm">
                                                {prod.packSize}
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <span className="font-medium text-gray-900 dark:text-gray-100">{item.quantity}</span>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <span className="font-medium text-gray-900 dark:text-gray-100">{item.freeQuantity || 0}</span>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300">
                                            {formatCurrency(item.mrp)}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(item.salePrice)}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <Badge variant="green" size="sm">
                                                {item.gstPercent}%
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right font-medium text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(rowTotal)}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </SectionCard>

            {/* Payment Summary */}
            <SectionCard
                title="Payment Summary"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                }
                iconColor="green"
                className="mb-0"
            >
                <div className="space-y-2">
                    {sell.paymentTerms && (
                        <div className="bg-emerald-50/40 dark:bg-slate-800/50 p-2.5 rounded-lg border border-emerald-100 dark:border-gray-700 flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Payment Terms:</span>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{sell.paymentTerms}</span>
                        </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-800/60 flex flex-col justify-between">
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Gross Amount</span>
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono mt-1">
                                {formatCurrency(sell.grossAmount || 0)}
                            </span>
                        </div>
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-800/60 flex flex-col justify-between">
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Total GST</span>
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono mt-1">
                                {formatCurrency(calculatedTotalGST)}
                            </span>
                        </div>
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-800/60 flex flex-col justify-between">
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Total Order Amount</span>
                            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 font-mono mt-1">
                                {formatCurrency(sell.netAmount || sell.finalAmount || 0)}
                            </span>
                        </div>
                    </div>
                </div>
            </SectionCard>
        </Modal >
    );
};

export default SellModal;
