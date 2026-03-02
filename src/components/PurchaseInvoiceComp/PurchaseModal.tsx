import React from 'react';
import { Modal, SectionCard, Button, Badge } from '../common';
import { formatMonthYear } from '../../helper/dateUtils';


interface PurchaseItem {
    productId: {
        _id: string;
        brandName: string;
        genericName?: string;
        packSize?: string;
    };
    packSize: string;
    quantity: number;
    orderedQuantity?: number;
    mrp: number;
    purchasePrice: number;
    gstPercent: number;
    gstAmount: number;
    totalAmount: number;
    deliveryDate: string;
    batchNo: string;
    expiryDate: string;
    _id: string;
    receivedQuantity?: number;
    itemCode?: string;
    manufacturingDate?: string;
}

interface SupplierInfo {
    _id: string;
    name: string;
    contactPersons: { name: string; designation?: string; phone?: string; email?: string }[];
    address?: string;
    gstin?: string;
    drugLicenseNo?: string;
}

interface WarehouseInfo {
    _id: string;
    name: string;
    code?: string;
    address?: string;
}

interface Purchase {
    _id: string;
    invoiceNo: string;
    invoiceDate: string;
    type?: string;
    deliveryInfo?: {
        address: string;
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        gstin: string;
        dlNo1: string;
        dlNo2: string; // Changed from dlNoS
        cin: string;
    };
    supplierId: SupplierInfo;
    warehouseId: WarehouseInfo;
    items: PurchaseItem[];
    grossAmount: number;
    totalGST: number;
    netAmount: number;
    status: string;
    hasSales?: boolean;
    paymentTerms?: string; // Added top-level paymentTerms
    createdAt: string;
    updatedAt: string;
    entryDate?: string;
    purchaseEntryNo?: string;
    receivedAmount?: number;
    receivedGrossAmount?: number;
    receivedTotalGST?: number;
    poId?: string;
    isEntry?: boolean;
}

interface Props {
    purchase: Purchase;
    onClose: () => void;
    onEdit: (purchase: Purchase) => void;
    viewType?: 'order' | 'entry';
}

const PurchaseModal: React.FC<Props> = ({ purchase, onClose, onEdit, viewType = 'order' }) => {


    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    };

    const isEntryView = viewType === 'entry';
    const displayFinalAmount = isEntryView && (purchase as any).receivedAmount !== undefined
        ? (purchase as any).receivedAmount
        : purchase.netAmount;

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            title={isEntryView ? "Purchase Entry Details" : "Purchase Order Details"}
            headerColor={isEntryView ? "green" : "blue"}
            size="5xl"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Close
                    </Button>
                    {!isEntryView ? (
                        purchase.status !== 'COMPLETED' ? (
                            <Button
                                variant="primary"
                                onClick={() => {
                                    onClose();
                                    onEdit(purchase);
                                }}
                            >
                                Edit Purchase
                            </Button>
                        ) : !purchase.hasSales ? (
                            <Button
                                variant="primary"
                                onClick={() => {
                                    onClose();
                                    onEdit(purchase);
                                }}
                            >
                                Edit Entry
                            </Button>
                        ) : null
                    ) : !purchase.hasSales ? (
                        <Button
                            variant="primary"
                            onClick={() => {
                                onClose();
                                onEdit(purchase);
                            }}
                        >
                            Edit Entry
                        </Button>
                    ) : null}
                </>
            }
        >
            {/* ... Purchase/Supplier/Delivery/Warehouse sections are mostly same ... */}
            {/* Purchase Information */}
            <SectionCard
                title={isEntryView ? "Entry Information" : "Purchase Information"}
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                }
                iconColor={isEntryView ? "green" : "blue"}
            >
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {/* Block 1: Invoice / Entry No */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1 uppercase tracking-wider">
                            {isEntryView ? "Entry Number" : "Invoice Number"}
                        </label>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-100 break-all font-mono">
                            {isEntryView ? (purchase.purchaseEntryNo || "N/A") : purchase.invoiceNo}
                        </p>
                    </div>

                    {/* Block 2: Date / PO No */}
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg border border-purple-100 dark:border-purple-800 transition-all hover:shadow-sm">
                        <label className="block text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1 uppercase tracking-wider">
                            {isEntryView ? "PO Invoice Number" : "Invoice Date"}
                        </label>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-100 break-all font-mono">
                            {isEntryView ? purchase.invoiceNo : new Date(purchase.invoiceDate).toLocaleDateString('en-GB').replace(/\//g, "-")}
                        </p>
                    </div>

                    {/* Block 3: Status / Entry Date (for Entry view, if we want Date) */}
                    {/* If Entry View, we might need a 4th block or squeeze it. 
                         Let's use the layout: 
                         Entry View: Entry# | PO# | EntryDate | Status
                         Order View: Inv# | InvDate | Status
                     */}

                    {isEntryView && (
                        <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg border border-orange-100 dark:border-orange-800 transition-all hover:shadow-sm">
                            <label className="block text-xs font-semibold text-orange-600 dark:text-orange-400 mb-1 uppercase tracking-wider">
                                Entry Date
                            </label>
                            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
                                {new Date(purchase.entryDate || purchase.updatedAt).toLocaleDateString('en-GB').replace(/\//g, "-")}
                            </p>
                        </div>
                    )}

                    {!isEntryView && (
                        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-100 dark:border-green-800 transition-all hover:shadow-sm flex flex-col justify-center">
                            <label className="block text-xs font-semibold text-green-600 dark:text-green-400 mb-1 uppercase tracking-wider">
                                Status
                            </label>
                            <div>
                                <Badge variant={purchase.status === "COMPLETED" ? "green" : "yellow"} dot>
                                    {purchase.status}
                                </Badge>
                            </div>
                        </div>
                    )}
                </div>
            </SectionCard>

            {/* Supplier Information */}
            <SectionCard
                title="Supplier Information"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                }
                iconColor="purple"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md col-span-1 md:col-span-2 lg:col-span-1">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Supplier Name
                        </label>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                            {purchase.supplierId?.name}
                        </p>

                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Contact Person
                        </label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {purchase.supplierId?.contactPersons?.[0]?.name || "N/A"}
                        </p>
                        <div className="flex flex-col gap-0.5 mt-1">
                            {purchase.supplierId?.contactPersons?.[0]?.phone && (
                                <a href={`tel:${purchase.supplierId?.contactPersons?.[0]?.phone}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                                    <span className="opacity-75">Phone:</span> {purchase.supplierId?.contactPersons?.[0]?.phone}
                                </a>
                            )}
                            {purchase.supplierId?.contactPersons?.[0]?.email && (
                                <a href={`mailto:${purchase.supplierId?.contactPersons?.[0]?.email}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                                    <span className="opacity-75">Email:</span> {purchase.supplierId?.contactPersons?.[0]?.email}
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            GSTIN & License
                        </label>
                        <div className="flex flex-col gap-1.5">
                            <div>
                                <span className="text-xs text-gray-500 mr-2">GSTIN:</span>
                                <span className="text-sm font-medium font-mono text-gray-900 dark:text-white">{purchase.supplierId?.gstin || "N/A"}</span>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 mr-2">DL No:</span>
                                <span className="text-sm font-medium font-mono text-gray-900 dark:text-white">{purchase.supplierId?.drugLicenseNo || "N/A"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md md:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Address
                        </label>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {purchase.supplierId?.address || "N/A"}
                        </p>
                    </div>
                </div>
            </SectionCard>

            {/* Delivery Information */}
            <SectionCard
                title="Delivery Information"
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                }
                iconColor="green"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md col-span-1 md:col-span-2 lg:col-span-1">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Warehouse Name
                        </label>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                            {purchase.deliveryInfo?.name || purchase.warehouseId?.name}
                        </p>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Contact Person
                        </label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {purchase.deliveryInfo?.contactPerson || "N/A"}
                        </p>
                        <div className="flex flex-col gap-0.5 mt-1">
                            {purchase.deliveryInfo?.phone && (
                                <a href={`tel:${purchase.deliveryInfo?.phone}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                                    <span className="opacity-75">Phone:</span> {purchase.deliveryInfo?.phone}
                                </a>
                            )}
                            {purchase.deliveryInfo?.email && (
                                <a href={`mailto:${purchase.deliveryInfo?.email}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                                    <span className="opacity-75">Email:</span> {purchase.deliveryInfo?.email}
                                </a>
                            )}
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            GSTIN & License
                        </label>
                        <div className="flex flex-col gap-1.5">
                            <div>
                                <span className="text-xs text-gray-500 mr-2">GSTIN:</span>
                                <span className="text-sm font-medium font-mono text-gray-900 dark:text-white">{purchase.deliveryInfo?.gstin || "N/A"}</span>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 mr-2">CIN:</span>
                                <span className="text-sm font-medium font-mono text-gray-900 dark:text-white">{purchase.deliveryInfo?.cin || "N/A"}</span>
                            </div>
                            {(purchase.deliveryInfo?.dlNo1 || purchase.deliveryInfo?.dlNo2) && (
                                <div>
                                    <span className="text-xs text-gray-500 mr-2">DL:</span>
                                    <span className="text-sm font-medium font-mono text-gray-900 dark:text-white" title={`${purchase.deliveryInfo?.dlNo1 || ''} | ${purchase.deliveryInfo?.dlNo2 || ''}`}>
                                        {purchase.deliveryInfo?.dlNo1 ? purchase.deliveryInfo.dlNo1 : "N/A"}
                                        {purchase.deliveryInfo?.dlNo2 ? `, ${purchase.deliveryInfo.dlNo2}` : ""}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-slate-800 hover:shadow-md md:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                            Address
                        </label>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {purchase.deliveryInfo?.address || purchase.warehouseId?.address || "N/A"}
                        </p>
                    </div>
                </div>
            </SectionCard>

            {/* Purchase Items */}
            <SectionCard
                title={isEntryView ? "Entry Items" : "Purchase Items"}
                icon={
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                }
                iconColor="orange"
                badge={`${purchase.items.length} ${purchase.items.length === 1 ? 'Item' : 'Items'}`}
                badgeColor="orange"
            >
                <div className="overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Medicine
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Batch Details
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Item Code
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Dates
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Pack
                                </th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    {isEntryView ? "Rec. Qty" : "Ord. Qty"}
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
                            {purchase.items.map((item, index) => {
                                // Calculate values based on view mode
                                const displayQty = isEntryView && item.receivedQuantity !== undefined
                                    ? item.receivedQuantity
                                    : item.quantity;

                                const displayTotal = isEntryView && item.receivedQuantity !== undefined
                                    ? (item.purchasePrice * item.receivedQuantity * (1 + item.gstPercent / 100))
                                    : item.totalAmount;

                                return (
                                    <tr key={item._id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-800/30' : ''}`}>
                                        <td className="px-3 py-2 text-sm">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">
                                                {item.productId?.brandName || "Unknown"}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                                                {(item.productId as any)?.composition}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-xs text-center">
                                            <div className="font-mono text-gray-900 dark:text-white font-medium">{item.batchNo || "-"}</div>
                                        </td>
                                        <td className="px-3 py-2 text-xs text-center text-gray-600 dark:text-gray-300">
                                            {item.itemCode || "-"}
                                        </td>
                                        <td className="px-3 py-2 text-xs text-center text-gray-600 dark:text-gray-300">
                                            {item.manufacturingDate && <div>Mfg: {formatMonthYear(item.manufacturingDate)}</div>}
                                            <div>Exp: {formatMonthYear(item.expiryDate)}</div>
                                            <div className="text-[10px] text-gray-400">Del: {new Date(item.deliveryDate).toLocaleDateString('en-GB').replace(/\//g, "-")}</div>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <Badge variant="blue" size="sm">
                                                {item.packSize || item.productId?.packSize || "-"}
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <div className="flex flex-col items-center">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {displayQty}
                                                </span>
                                                {/* In Order view, show Received if different */}
                                                {!isEntryView && item.receivedQuantity !== undefined && item.receivedQuantity !== item.quantity && (
                                                    <span className="text-[10px] text-orange-600 bg-orange-50 px-1 rounded dark:bg-orange-900/20 dark:text-orange-400">
                                                        Rec: {item.receivedQuantity}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right text-gray-700 dark:text-gray-300">
                                            {formatCurrency(item.mrp)}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(item.purchasePrice)}
                                        </td>
                                        <td className="px-3 py-2 text-sm text-center">
                                            <Badge variant="green" size="sm">
                                                {item.gstPercent}%
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2 text-sm text-right font-medium text-blue-600 dark:text-blue-400">
                                            {formatCurrency(displayTotal)}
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
                    {/* Gross and GST are hardled to recalculate in UI cleanly without stored fields, so showing Net is safest, or showing original */}
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>{isEntryView ? "Entry Gross Amount" : "Gross Amount"}:</span>
                        <span>{formatCurrency(
                            isEntryView && (purchase as any).receivedGrossAmount !== undefined
                                ? (purchase as any).receivedGrossAmount
                                : purchase.grossAmount
                        )}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-blue-600 dark:text-blue-400">
                        <span>{isEntryView ? "Entry Total GST" : "Total GST"}:</span>
                        <span>{formatCurrency(
                            isEntryView && (purchase as any).receivedTotalGST !== undefined
                                ? (purchase as any).receivedTotalGST
                                : purchase.totalGST
                        )}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Payment Terms:</span>
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                            {purchase.paymentTerms || "N/A"}
                        </span>
                    </div>

                    <div className="pt-2 border-t border-gray-100 dark:border-gray-700 mt-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                                <span className="text-base font-semibold text-green-600 dark:text-green-400">₹</span>
                                {isEntryView ? "Total Entry Amount" : "Total Order Amount"}:
                            </span>
                            <span className="text-base font-bold text-green-700 dark:text-green-400">
                                {formatCurrency(displayFinalAmount)}
                            </span>
                        </div>
                    </div>
                </div>
            </SectionCard>
        </Modal>
    );
};

export default PurchaseModal;
