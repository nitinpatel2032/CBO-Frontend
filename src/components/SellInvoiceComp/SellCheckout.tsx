import { useEffect, useState } from "react";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Textarea from "../form/input/TextArea";

/* ------- Interfaces ------- */
interface CheckoutInfo {
    finalAmount: number;
    paidAmount: number;
    dueAmount: number;
    paymentTerms: string;
    status: string;
}

interface MedicineInfo {
    totalPrice: number | string;
    quantity: number | string;
}

interface Props {
    onUpdate: (data: CheckoutInfo) => void;
    medicines: MedicineInfo[];
    initialPaymentTerms?: string;
}

const SellCheckout = ({ onUpdate, medicines, initialPaymentTerms }: Props) => {
    /* ------- States ------- */
    const [grossAmount, setGrossAmount] = useState(0);
    const [totalGST, setTotalGST] = useState(0);
    const [netAmount, setNetAmount] = useState(0);
    const [paymentTerms, setPaymentTerms] = useState(initialPaymentTerms || "");
    const [paymentTermsError, setPaymentTermsError] = useState("");

    /* ------- Calculate Derived Values whenever medicines change ------- */
    useEffect(() => {
        // Calculate total GST amount
        const gst = medicines.reduce(
            (acc, med) => acc + (Number((med as any).gstAmount) || 0),
            0
        );

        // Calculate net amount (total including GST)
        const net = medicines.reduce(
            (acc, med) => acc + (Number(med.totalPrice) || 0),
            0
        );

        // Gross amount = Net amount - Total GST
        const gross = net - gst;
        setGrossAmount(gross);
        setTotalGST(gst);
        setNetAmount(net);

        onUpdate({
            finalAmount: Number(net.toFixed(2)),
            paidAmount: 0,
            dueAmount: Number(net.toFixed(2)),
            paymentTerms,
            status: "completed",
        });
    }, [medicines, paymentTerms, onUpdate]);

    return (
        <div className="w-full flex flex-col border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 shadow-lg">
            {/* Header */}
            <div className="w-full bg-emerald-600 dark:bg-emerald-800 px-4 h-[50px] text-center text-sm font-bold tracking-wide uppercase rounded-t-xl text-white shadow-2xs border-b border-emerald-700/50 flex items-center justify-center">
                Checkout
            </div>

            {/* Financial Information */}
            <div className="flex flex-col p-3 gap-2">
                {/* Gross Amount */}
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Gross Amount</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 break-all">
                        ₹{grossAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>

                {/* Total GST */}
                <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Total GST</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300 break-all">
                        +₹{totalGST.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>

                <hr className="border-slate-200 dark:border-gray-700" />

                {/* Net Amount (Final Total) */}
                <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-slate-800 dark:text-white font-bold">Net Amount</span>
                    <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 break-all">
                        ₹{netAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>

                <hr className="border-slate-200 dark:border-gray-700 my-1" />

                {/* Payment Terms */}
                <div className="flex flex-col gap-1.5">
                    <Label required>Payment Terms</Label>
                    <Textarea
                        placeholder="Enter payment terms (e.g., Net 30, Due on Receipt, etc.)"
                        maxLength={500}
                        rows={3}
                        className={`px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 resize-none ${paymentTermsError
                            ? "border-red-500 focus:ring-red-500"
                            : "border-slate-200 dark:border-neutral-700 focus:ring-emerald-500 focus:border-emerald-500 dark:focus:border-emerald-500"
                            }`}
                        value={paymentTerms}
                        onChange={(e) => {
                            setPaymentTerms(e.target.value);
                            setPaymentTermsError("");
                        }}
                        onBlur={(e) => {
                            const value = e.target.value.trim();
                            if (!value) {
                                setPaymentTermsError("Payment Terms is required");
                            } else if (value.length > 500) {
                                setPaymentTermsError("Payment Terms must not exceed 500 characters");
                            }
                        }}
                        hint={paymentTermsError}
                        error={Boolean(paymentTermsError)}
                    />
                </div>
            </div>
        </div>
    );
};

export default SellCheckout;
