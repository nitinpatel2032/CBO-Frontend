import React, { useState, useEffect } from "react";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Textarea from "../form/input/TextArea";
import { MdClose, MdLocalShipping, MdNote, MdConfirmationNumber, MdCases } from "react-icons/md";

interface DeliveryInfo {
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
}

interface BankDetails {
    beneficiary: string;
    bankName: string;
    accountNo: string;
    ifsc: string;
    branch: string;
    isDefault?: boolean;
}

interface PDFModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (data: PDFExtraData) => void;
    initialDeliveryInfo: DeliveryInfo;
    initialExtraData?: {
        eWayBillNo?: string;
        eWayBillDate?: string;
        note?: string;
        noOfCases?: string;
        weight?: string;
        lrNo?: string;
        lrDate?: string;
        transportation?: string;
        selectedBanks?: BankDetails[];
    };
    availableBanks?: BankDetails[];
    customerName: string;
    readOnly?: boolean;
}

export interface PDFExtraData {
    eWayBillNo: string;
    eWayBillDate: string;
    note: string;
    noOfCases: string;
    weight: string;
    lrNo: string;
    lrDate: string;
    transportation: string;
    deliveryInfo: DeliveryInfo;
    selectedBanks: BankDetails[];
}

const SellPDFModal: React.FC<PDFModalProps> = ({
    isOpen,
    onClose,
    onGenerate,
    initialDeliveryInfo,
    initialExtraData,
    availableBanks = [],
    customerName,
    readOnly = false
}) => {
    const getDefaultSelectedBanks = () => {
        if (initialExtraData?.selectedBanks && initialExtraData.selectedBanks.length > 0) {
            return initialExtraData.selectedBanks;
        }
        const defaultBanks = availableBanks.filter(b => b.isDefault);
        if (defaultBanks.length > 0) return defaultBanks;
        if (availableBanks.length > 0) return [availableBanks[0]];
        return [];
    };

    const [extraData, setExtraData] = useState<PDFExtraData>({
        eWayBillNo: initialExtraData?.eWayBillNo || "",
        eWayBillDate: initialExtraData?.eWayBillDate ? new Date(initialExtraData.eWayBillDate).toISOString().split('T')[0] : "",
        note: initialExtraData?.note || "STORE IN A COOL, DRY AND DARK PLACE. WE ARE NOT LIABLE FOR ANY\nDETERIORATION OR DAMAGE OCCURRING AFTER DISPATCH DUE TO IMPROPER\nSTORAGE.",
        noOfCases: initialExtraData?.noOfCases || "",
        weight: initialExtraData?.weight || "",
        lrNo: initialExtraData?.lrNo || "",
        lrDate: initialExtraData?.lrDate ? new Date(initialExtraData.lrDate).toISOString().split('T')[0] : "",
        transportation: initialExtraData?.transportation || "",
        deliveryInfo: { ...initialDeliveryInfo },
        selectedBanks: getDefaultSelectedBanks(),
    });

    useEffect(() => {
        if (isOpen) {
            setExtraData({
                eWayBillNo: initialExtraData?.eWayBillNo || "",
                eWayBillDate: initialExtraData?.eWayBillDate ? new Date(initialExtraData.eWayBillDate).toISOString().split('T')[0] : "",
                note: initialExtraData?.note || "STORE IN A COOL, DRY AND DARK PLACE. WE ARE NOT LIABLE FOR ANY\nDETERIORATION OR DAMAGE OCCURRING AFTER DISPATCH DUE TO IMPROPER\nSTORAGE.",
                noOfCases: initialExtraData?.noOfCases || "",
                weight: initialExtraData?.weight || "",
                lrNo: initialExtraData?.lrNo || "",
                lrDate: initialExtraData?.lrDate ? new Date(initialExtraData.lrDate).toISOString().split('T')[0] : "",
                transportation: initialExtraData?.transportation || "",
                deliveryInfo: { ...initialDeliveryInfo },
                selectedBanks: getDefaultSelectedBanks(),
            });
        }
    }, [isOpen, initialExtraData, initialDeliveryInfo, availableBanks]);

    if (!isOpen) return null;

    const handleBankToggle = (bank: BankDetails) => {
        if (readOnly) return;
        const isSelected = extraData.selectedBanks.some(b => b.accountNo === bank.accountNo);
        if (isSelected) {
            setExtraData(prev => ({
                ...prev,
                selectedBanks: prev.selectedBanks.filter(b => b.accountNo !== bank.accountNo)
            }));
        } else {
            setExtraData(prev => ({
                ...prev,
                selectedBanks: [...prev.selectedBanks, bank]
            }));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (readOnly) return;
        const { name, value } = e.target;
        if (name.startsWith("delivery.")) {
            const field = name.split(".")[1];
            setExtraData(prev => ({
                ...prev,
                deliveryInfo: { ...prev.deliveryInfo, [field]: value }
            }));
        } else {
            setExtraData(prev => ({ ...prev, [name]: value }));
        }
    };

    const inputClass = `px-3 py-1.5 text-sm rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-neutral-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500 transition-all duration-200 w-full ${readOnly ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800/50' : ''}`;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                {/* Header */}
                <div className="bg-emerald-600 dark:bg-emerald-800 px-5 py-3 flex justify-between items-center text-white border-b border-emerald-700/50">
                    <div className="flex items-center gap-2">
                        <MdLocalShipping size={20} className="text-white" />
                        <h2 className="text-sm sm:text-base font-bold tracking-wide uppercase">Invoice Details: {customerName} {readOnly && "(Read Only)"}</h2>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                        <MdClose size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-5 max-h-[78vh] overflow-y-auto custom-scrollbar">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div>
                            <Label><MdConfirmationNumber className="inline mr-1 text-emerald-600 dark:text-emerald-400" /> E-way Bill No</Label>
                            <Input
                                name="eWayBillNo"
                                value={extraData.eWayBillNo}
                                onChange={handleChange}
                                placeholder="E-way bill number"
                                className={inputClass}
                                disabled={readOnly}
                            />
                        </div>
                        <div>
                            <Label>E-way Bill Date</Label>
                            <Input
                                type="date"
                                name="eWayBillDate"
                                value={extraData.eWayBillDate}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={readOnly}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        <div>
                            <Label><MdCases className="inline mr-1 text-emerald-600 dark:text-emerald-400" /> No. of Cases</Label>
                            <Input
                                name="noOfCases"
                                value={extraData.noOfCases}
                                onChange={handleChange}
                                placeholder="e.g. 5 Boxes"
                                className={inputClass}
                                disabled={readOnly}
                            />
                        </div>
                        <div>
                            <Label>Total Weight</Label>
                            <Input
                                name="weight"
                                value={extraData.weight}
                                onChange={handleChange}
                                placeholder="e.g. 25 Kg"
                                className={inputClass}
                                disabled={readOnly}
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <Label><MdNote className="inline mr-1 text-emerald-600 dark:text-emerald-400" /> Note / Remarks</Label>
                        <Textarea
                            name="note"
                            value={extraData.note}
                            onChange={handleChange}
                            placeholder="Add any additional notes for the invoice..."
                            className={`${inputClass} h-14 resize-none`}
                            disabled={readOnly}
                        />
                    </div>

                    <div className="mb-3">
                        <Label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Bank Details</Label>
                        <div className="space-y-1.5">
                            {availableBanks.length > 0 ? (
                                availableBanks.map((bank, idx) => (
                                    <label key={idx} className={`flex items-start gap-2.5 p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg ${!readOnly ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50' : ''} transition-colors group`}>
                                        <input
                                            type="checkbox"
                                            className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 transition-all cursor-pointer"
                                            checked={extraData.selectedBanks.some(b => b.accountNo === bank.accountNo)}
                                            onChange={() => handleBankToggle(bank)}
                                            disabled={readOnly}
                                        />
                                        <div className="flex-1">
                                            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{bank.bankName} - {bank.accountNo}</div>
                                            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">{bank.beneficiary} | {bank.ifsc}</div>
                                        </div>
                                    </label>
                                ))
                            ) : (
                                <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">No bank details found for this warehouse. Please add them in Settings.</p>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                        <h3 className="text-sm font-semibold mb-2.5 flex items-center gap-2 text-slate-800 dark:text-slate-200">
                            <MdLocalShipping className="text-emerald-600 dark:text-emerald-400" />
                            Delivery Address
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <Label>Contact Person</Label>
                                <Input
                                    name="delivery.contactPerson"
                                    value={extraData.deliveryInfo.contactPerson}
                                    onChange={handleChange}
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                            <div>
                                <Label>Phone Number</Label>
                                <Input
                                    name="delivery.phone"
                                    value={extraData.deliveryInfo.phone}
                                    onChange={handleChange}
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Email</Label>
                                <Input
                                    name="delivery.email"
                                    value={extraData.deliveryInfo.email}
                                    onChange={handleChange}
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <Label>Address</Label>
                                <Textarea
                                    name="delivery.address"
                                    value={extraData.deliveryInfo.address}
                                    onChange={handleChange}
                                    className={`${inputClass} h-14 resize-none`}
                                    disabled={readOnly}
                                />
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <Label>Transportation</Label>
                                <Input
                                    name="transportation"
                                    value={extraData.transportation}
                                    onChange={handleChange}
                                    placeholder="Carrier Name"
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                            <div>
                                <Label>LR No.</Label>
                                <Input
                                    name="lrNo"
                                    value={extraData.lrNo}
                                    onChange={handleChange}
                                    placeholder="LR Number"
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                            <div>
                                <Label>LR Date</Label>
                                <Input
                                    type="date"
                                    name="lrDate"
                                    value={extraData.lrDate}
                                    onChange={handleChange}
                                    className={inputClass}
                                    disabled={readOnly}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2.5">
                    <button
                        onClick={onClose}
                        className="px-4 py-1.5 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => onGenerate(extraData)}
                        className="px-5 py-1.5 bg-emerald-600 dark:bg-emerald-700 hover:bg-emerald-700 dark:hover:bg-emerald-800 text-white text-sm font-semibold rounded-md shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
                    >
                        {readOnly ? "Download Only" : "Generate & Download PDF"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SellPDFModal;
