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
            <span className="bg-gradient-to-r from-green-400 to-green-500 dark:from-green-500 dark:to-green-600 w-full p-2 text-center text-base font-semibold rounded-t-xl text-green-950 dark:text-green-50 shadow-sm">
                Checkout
            </span>

            {/* Financial Information */}
            <div className="flex flex-col p-3 gap-3">
                {/* Gross Amount */}
                <div className="flex flex-wrap gap-2 justify-between items-center text-sm">
                    <span className="text-gray-600 dark:text-gray-300">Gross Amount</span>
                    <span className="text-gray-900 dark:text-white font-semibold break-all">
                        ₹{Number(grossAmount.toFixed(2)).toLocaleString("en-IN")}
                    </span>
                </div>

                {/* Total GST */}
                <div className="flex flex-wrap gap-2 justify-between items-center text-sm">
                    <span className="text-gray-600 dark:text-gray-300">Total GST</span>
                    <span className="text-gray-900 dark:text-white font-semibold break-all">
                        ₹{Number(totalGST.toFixed(2)).toLocaleString("en-IN")}
                    </span>
                </div>

                <hr className="border-slate-300 dark:border-neutral-700 my-1" />

                {/* Net Amount (Final Total) */}
                <div className="flex flex-wrap gap-2 justify-between items-center text-base font-bold">
                    <span className="text-black-600 dark:text-white">Net Amount</span>
                    <span className="text-green-600 dark:text-green-400 break-all">
                        ₹{Number(netAmount.toFixed(2)).toLocaleString("en-IN")}
                    </span>
                </div>

                <hr className="border-slate-300 dark:border-neutral-700 my-1.5" />


                {/* Payment Terms */}
                <div className="">
                    <Label required>Payment Terms</Label>
                    <Textarea
                        placeholder="e.g., 30 days, Net 30, Payment on delivery, etc."
                        maxLength={500}
                        rows={3}
                        className={`px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 resize-none ${paymentTermsError
                            ? "border-red-500 focus:ring-red-500"
                            : "border-slate-200 dark:border-neutral-700 focus:ring-green-500"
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
