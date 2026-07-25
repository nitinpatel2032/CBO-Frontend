import { useEffect, useState } from "react";
import { roundCurrency } from "@/utils/taxUtils";

/* ---------- Components ---------- */
import Label from "../form/Label";
import Textarea from "../form/input/TextArea";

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
    <div className="w-1/4 flex flex-col border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 shadow-sm h-fit sticky top-20">
      {/* Header */}
      <div className="w-full bg-brand-600 dark:bg-slate-800/95 px-4 h-[50px] text-center text-sm font-bold tracking-wide uppercase rounded-t-xl text-white shadow-2xs border-b border-brand-700/50 dark:border-slate-700/80 flex items-center justify-center">
        Summary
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

        {/* GST Amount */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-600 dark:text-slate-400 font-medium">Total GST</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300 break-all">
            +₹{totalGST.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <hr className="border-slate-200 dark:border-gray-700" />

        {/* Final Total */}
        <div className="flex justify-between items-center text-sm font-semibold">
          <span className="text-slate-800 dark:text-white font-bold">Net Amount</span>
          <span className="text-base font-bold text-brand-600 dark:text-brand-400 break-all">
            ₹{netAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <hr className="border-slate-200 dark:border-gray-700 my-1" />


        {/* Payment Terms */}
        <div className="flex flex-col gap-1.5">
          <Label required={!entryMode}>Payment Terms</Label>
          <Textarea
            name="paymentTerms"
            id="paymentTerms"
            placeholder="Enter payment terms (e.g., Net 30, Due on Receipt, etc.)"
            value={paymentTerms}
            onChange={(e) => onPaymentTermsChange?.(e.target.value)}
            className="px-3 py-2 text-sm rounded-md dark:text-slate-300 focus:ring-1 transition-all duration-200 bg-white dark:bg-gray-950 border-slate-200 dark:border-neutral-700 focus:ring-brand-500 focus:border-brand-500 dark:focus:border-brand-500 resize-none h-20"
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
