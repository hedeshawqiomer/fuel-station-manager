import React, { useState } from "react";
import { X } from "lucide-react";
import Spinner from "./ui/Spinner";
import { toast } from "sonner";

const AlterLoanModal = ({ isOpen, onClose, loan, onUpdate }) => {
  const [mode, setMode] = useState("partial");
  const [payNow, setPayNow] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const currentPaid = Number(loan.paid) || 0;
  const currentTotal = Number(loan.total) || 0;
  const currentDebt = currentTotal - currentPaid;
  const remainingAfter = Math.max(0, currentDebt - (Number(payNow) || 0));

  const handleInputChange = (e) => {
    let val = Number(e.target.value);
    if (val < 0) return;
    if (val > currentDebt) {
      val = currentDebt;
      toast.warning("ناتوانێت زیاتر بێت لە قەرز");
    }
    setPayNow(val);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let updated = { ...loan };
    if (mode === "paid") {
      updated.paid = currentTotal;
      updated.status = "paid";
    } else {
      const pay = Number(payNow) || 0;
      if (pay <= 0) return toast.error("تکایە بڕی پارە بنووسە");
      updated.paid = currentPaid + pay;
      if (currentTotal - updated.paid <= 0) {
        updated.status = "paid";
      } else {
        updated.status = "partial";
      }
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const ok = await onUpdate(updated);
      if (ok !== false) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 text-right"
      dir="rtl"
    >
      <div className="card-base w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 bg-surface border-border">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surface-hover rounded-t-xl">
          <h6 className="text-text-main font-bold m-0">
            گۆڕینی قەرز{" "}
            <span className="text-primary text-sm">({loan.customer})</span>
          </h6>
          <button
            onClick={!isSubmitting ? onClose : undefined}
            disabled={isSubmitting}
          >
            <X
              size={20}
              className="text-text-muted hover:text-text-main transition-colors"
            />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-surface-hover p-3 rounded-lg border border-border flex justify-between">
            <span className="text-text-muted">کۆی قەرزی ئێستا:</span>
            <span className="text-red-500 font-bold font-mono">
              {currentDebt.toLocaleString()} IQD
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div
              onClick={() => setMode("partial")}
              className={`p-3 rounded-lg border cursor-pointer text-center transition-all ${mode === "partial" ? "border-primary bg-primary/10 text-text-main" : "border-border bg-surface-hover text-text-muted"}`}
            >
              <div className="font-bold text-sm">پێدانی بڕێک</div>
            </div>
            <div
              onClick={() => setMode("paid")}
              className={`p-3 rounded-lg border cursor-pointer text-center transition-all ${mode === "paid" ? "border-primary bg-primary/10 text-text-main" : "border-border bg-surface-hover text-text-muted"}`}
            >
              <div className="font-bold text-sm">پێدانی هەمووی</div>
            </div>
          </div>
          {mode === "partial" && (
            <div className="bg-surface-hover p-3 rounded-lg border border-border space-y-3 animate-in slide-in-from-top-2 fade-in">
              <label className="text-xs text-text-muted">بڕی پارەی ئێستا</label>
              <input
                type="number"
                min="0"
                max={currentDebt}
                onWheel={(e) => e.target.blur()}
                value={payNow}
                onChange={handleInputChange}
                placeholder="IQD ..."
                className="w-full p-2 bg-surface border border-border rounded focus:border-primary outline-none text-text-main font-mono appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                autoFocus
                disabled={isSubmitting}
              />
              <div className="flex justify-between text-sm text-text-muted pt-2 border-t border-border">
                <span>ماوە دوای پارەدان:</span>{" "}
                <span className="text-red-500 font-bold">
                  {remainingAfter.toLocaleString()}
                </span>
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Spinner size={18} />
                چاوەڕێ بکە...
              </>
            ) : (
              "پاشەکەوتکردن"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AlterLoanModal;
