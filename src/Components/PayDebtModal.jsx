import React, { useState } from "react";
import { X, HandCoins, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { inputBaseClass } from "./ui/inputStyles";
import Spinner from "./ui/Spinner";

const PayDebtModal = ({ isOpen, onClose, customer, onSave, specificTransaction = null }) => {
  if (!isOpen || !customer) return null;

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const maxAmount = specificTransaction 
     ? (Number(specificTransaction.totalAmount || specificTransaction.total || 0) - Number(specificTransaction.paidAmount || specificTransaction.paid || 0))
     : Number(customer?.balance || 0);

  const cleanAmountTyped = Number(amount) || 0;
  const dynamicRemaining = Math.max(0, Number(maxAmount) - cleanAmountTyped);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numAmount = Number(amount);

    if (numAmount <= 0) {
      return toast.error("تکایە بڕێکی دروست بنووسە");
    }

    if (numAmount > maxAmount) {
      return toast.error("بڕی پارە ناتوانێت لە قەرزەکە زیاتر بێت");
    }

    setIsSubmitting(true);
    await onSave({
      customerId: customer.id,
      amount: numAmount,
      note: note.trim(),
      transactionId: specificTransaction ? specificTransaction.id : undefined
    });
    setIsSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-right"
      dir="rtl"
    >
      <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-border bg-surface text-text-main rounded-t-xl">
          <h5 className="font-bold flex items-center gap-2 text-emerald-400">
            <HandCoins size={20} /> دانەوەی قەرز (وەرگرتنی کاش)
          </h5>
          <button
            onClick={!isSubmitting ? onClose : undefined}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-text-main disabled:opacity-50"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-surface-active/50 border border-border rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                <User size={20} />
              </div>
              <div>
                <p className="text-text-main font-bold text-sm">
                  {customer.name}
                </p>
                <p className="text-text-muted text-xs">کڕیار</p>
              </div>
            </div>
            <div className="text-left">
              <p className="text-text-muted text-[10px] uppercase font-bold mb-0.5">
                {specificTransaction ? "بڕی قەرز بۆ ئەم پسوڵەیە پاش پارەدان" : "قەرزی ماوە پاش پارەدان"}
              </p>
              <div className="text-red-400 font-mono font-bold text-lg">
                {dynamicRemaining.toLocaleString()}{" "}
                <span className="text-xs">IQD</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-text-muted text-xs mb-1.5 block font-medium">
                بڕی وەرگیراو بە کاش (IQD)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputBaseClass} text-xl font-bold text-emerald-400 font-mono`}
                placeholder="0"
                autoFocus
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="text-text-muted text-xs mb-1.5 block font-medium">
                تێبینی (پسوڵە)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={inputBaseClass}
                placeholder="دانەوەی کاش..."
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !amount || Number(amount) <= 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-text-main font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:bg-emerald-600"
            >
              {isSubmitting ? <Spinner size={18} /> : <HandCoins size={18} />}
              {isSubmitting ? "ئامادەکردن..." : "پاشەکەوتکردنی پارە"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PayDebtModal;
