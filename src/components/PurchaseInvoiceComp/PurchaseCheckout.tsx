import { useEffect, useState } from "react";
import { roundCurrency } from "@/utils/taxUtils";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Textarea from "../form/input/TextArea";

/* ---------- Icons ---------- */
import { MdPayment } from "react-icons/md";

/* ------- Interfaces ------- */
interface CheckoutInfo {
  grossAmount: number;
  totalGST: number;
  netAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
}

interface MedicineInfo {
  purchasePrice: number | string; // Per Unit (Taxable)
  gstAmount?: number | string; // Tax amount for line or unit
  gstRate?: number | string;
  totalPrice: number | string; // Per Unit (Inclusive)
  quantity: number | string;
}

interface Props {
  setCheckout: (data: CheckoutInfo) => void;
  medicines: MedicineInfo[];
  paymentTerms?: string;
  onPaymentTermsChange?: (value: string) => void;
  entryMode?: boolean;
}

const PurchaseCheckout = ({ setCheckout, medicines, paymentTerms = "", onPaymentTermsChange, entryMode }: Props) => {
  /* ------- States ------- */
  const [grossAmount, setGrossAmount] = useState(0);
  const [totalGST, setTotalGST] = useState(0);
  const [netAmount, setNetAmount] = useState(0);

  /* ------- Calculate Derived Values whenever medicines change ------- */
  useEffect(() => {
    let gross = 0;
    let gst = 0;

    medicines.forEach((med) => {
      const qty = Number(med.quantity) || 0;
      const price = Number(med.purchasePrice) || 0;
      const gstRate = Number(med.gstRate) || 0;
      const lineTaxable = price * qty;
      const lineGst = med.gstAmount !== undefined && Number(med.gstAmount) > 0
        ? Number(med.gstAmount) * (Number(med.gstAmount) > price ? 1 : qty)
        : lineTaxable * (gstRate / 100);

      gross += lineTaxable;
      gst += lineGst;
    });

    // High precision currency rounding
    const finalGross = roundCurrency(gross);
    const finalGst = roundCurrency(gst);
    const finalNet = roundCurrency(finalGross + finalGst);

    setGrossAmount(finalGross);
    setTotalGST(finalGst);
    setNetAmount(finalNet);

    setCheckout({
      grossAmount: finalGross,
      totalGST: finalGst,
      netAmount: finalNet,
      paidAmount: 0,
      dueAmount: finalNet,
      status: "completed",
    });
  }, [medicines, setCheckout]);

  return (
    <div className="w-1/4 flex flex-col border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 shadow-sm h-fit sticky top-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-700 dark:to-blue-800 w-full px-4 py-2.5 text-center text-base font-semibold rounded-t-lg text-white shadow-sm">
        Summary
      </div>

      {/* Financial Information */}
      <div className="flex flex-col p-3 gap-2">
        {/* Gross Amount */}
        <div className="flex justify-between items-center text-xs md:text-base">
          <span className="text-gray-600 dark:text-gray-400">Gross Amount</span>
          <span className="font-semibold text-gray-800 dark:text-gray-200">
            ₹{grossAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* GST Amount */}
        <div className="flex justify-between items-center text-xs md:text-base">
          <span className="text-gray-600 dark:text-gray-400">Total GST</span>
          <span className="font-semibold text-gray-600 dark:text-gray-200">
            +₹{totalGST.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>

        <hr className="border-slate-200 dark:border-gray-700" />

        {/* Final Total */}
        <div className="flex justify-between items-center text-sm md:text-base font-semibold">
          <span className="text-gray-800 dark:text-white">Net Amount</span>
          <span className="text-blue-600 dark:text-blue-400">
            ₹{netAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>

        <hr className="border-slate-200 dark:border-gray-700 my-1" />


        {/* Payment Terms */}
        <div className="flex flex-col gap-1.5">
          <Label required={!entryMode}>
            <MdPayment className="ml-0.5 dark:text-white/90 text-gray-800" size={16} />
            Payment Terms
          </Label>
          <Textarea
            name="paymentTerms"
            id="paymentTerms"
            placeholder="Enter payment terms (e.g., Net 30, Due on Receipt, etc.)"
            value={paymentTerms}
            onChange={(e) => onPaymentTermsChange?.(e.target.value)}
            className="px-3 py-2 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500 resize-none h-20"
            readOnly={entryMode}
            disabled={entryMode}
            maxLength={500}
          />
        </div>
      </div>
    </div>
  );
};

export default PurchaseCheckout;
