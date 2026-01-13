import React, { useState } from "react";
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
    const [extraData, setExtraData] = useState<PDFExtraData>({
        // ... (state init)
        eWayBillNo: initialExtraData?.eWayBillNo || "",
        eWayBillDate: initialExtraData?.eWayBillDate ? new Date(initialExtraData.eWayBillDate).toISOString().split('T')[0] : "",
        note: initialExtraData?.note || "STORE IN A COOL, DRY AND DARK PLACE. WE ARE NOT LIABLE FOR ANY\nDETERIORATION OR DAMAGE OCCURRING AFTER DISPATCH DUE TO IMPROPER\nSTORAGE.",
        noOfCases: initialExtraData?.noOfCases || "",
        weight: initialExtraData?.weight || "",
        lrNo: initialExtraData?.lrNo || "",
        lrDate: initialExtraData?.lrDate ? new Date(initialExtraData.lrDate).toISOString().split('T')[0] : "",
        transportation: initialExtraData?.transportation || "",
        deliveryInfo: { ...initialDeliveryInfo },
        selectedBanks: initialExtraData?.selectedBanks || availableBanks.filter(b => b.isDefault) || [availableBanks[0]],
    });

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

    const inputClass = `px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all shadow-sm w-full outline-none ${readOnly ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800' : ''}`;

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
                {/* Header */}
                <div className="bg-green-600 px-6 py-4 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                        <MdLocalShipping size={24} />
                        <h2 className="text-xl font-bold italic underline">Invoice Details: {customerName} {readOnly && "(Read Only)"}</h2>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                        <MdClose size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <Label><MdConfirmationNumber className="inline mr-1 text-green-600" /> E-way Bill No</Label>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <Label><MdCases className="inline mr-1 text-green-600" /> No. of Cases</Label>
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



                    <div className="mb-6">
                        <Label><MdNote className="inline mr-1 text-green-600" /> Note / Remarks</Label>
                        <Textarea
                            name="note"
                            value={extraData.note}
                            onChange={handleChange}
                            placeholder="Add any additional notes for the invoice..."
                            className={`${inputClass} h-20 resize-none`}
                            disabled={readOnly}
                        />
                    </div>

                    <div className="mb-6">
                        <Label className="mb-2 block font-semibold text-slate-700 dark:text-slate-300">Bank Details</Label>
                        <div className="space-y-2">
                            {availableBanks.length > 0 ? (
                                availableBanks.map((bank, idx) => (
                                    <label key={idx} className={`flex items-start gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg ${!readOnly ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50' : ''} transition-colors group`}>
                                        <input
                                            type="checkbox"
                                            className="mt-1 w-4 h-4 text-green-600 rounded border-slate-300 focus:ring-green-500 transition-all cursor-pointer"
                                            checked={extraData.selectedBanks.some(b => b.accountNo === bank.accountNo)}
                                            onChange={() => handleBankToggle(bank)}
                                            disabled={readOnly}
                                        />
                                        <div className="flex-1">
                                            <div className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-green-600 transition-colors">{bank.bankName} - {bank.accountNo}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">{bank.beneficiary} | {bank.ifsc}</div>
                                        </div>
                                    </label>
                                ))
                            ) : (
                                <p className="text-sm text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">No bank details found for this warehouse. Please add them in Settings.</p>
                            )}
                        </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-200">
                            <MdLocalShipping className="text-green-600" />
                            Delivery Address
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                    className={`${inputClass} h-20 resize-none`}
                                    disabled={readOnly}
                                />
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => onGenerate(extraData)}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg shadow-green-500/30 transition-all flex items-center gap-2 text-sm"
                    >
                        {readOnly ? "Download Only" : "Generate & Download PDF"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SellPDFModal;
