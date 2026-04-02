import React from "react";
import { Wallet } from "lucide-react";
import { inputBaseClass } from "../ui/inputStyles";

export const PaymentStatusSelector = ({
  paymentStatus,
  paidAmount,
  totalPrice,
  onStatusChange,
  onPaidAmountChange,
}) => {
  const calculateRemaining = () => {
    const pay = Number(paidAmount) || 0;
    const rem = totalPrice - pay;
    return rem > 0 ? rem : 0;
  };

  // Safe normalization function to handle all variations of the statuses
  const normalizeActiveState = (s) => {
    const str = (s || "").toString().toLowerCase().trim();
    if (str === "paid" || str === "full_paid") return "paid";
    if (str === "partial") return "partial";
    if (str === "not paid" || str === "not_paid") return "not_paid";
    return "paid"; // Default fallback
  };

  const activeStatus = normalizeActiveState(paymentStatus);

  return (
    <div className="bg-surface-active/50 border border-border rounded-xl p-5 relative pt-7 mb-6">
      <h6 className="text-primary font-bold text-xs absolute -top-2.5 right-4 bg-surface-hover px-2 border border-border rounded flex items-center gap-1">
        <Wallet size={12} /> شێوازی پارەدان
      </h6>
      <div className="flex flex-col gap-3">
        {/* Paid */}
        <div
          onClick={() => onStatusChange("paid")}
          className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${
            activeStatus === "paid"
              ? "bg-green-500/10 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.1)]"
              : "bg-surface hover:bg-surface-hover border-border opacity-70"
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
              activeStatus === "paid" ? "border-green-500" : "border-gray-500"
            }`}
          >
            {activeStatus === "paid" && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-in zoom-in-50" />
            )}
          </div>
          <span
            className={
              activeStatus === "paid"
                ? "text-green-400 font-bold text-sm"
                : "text-text-muted text-sm"
            }
          >
            پێدراو (Paid)
          </span>
        </div>

        {/* Partial */}
        <div
          onClick={() => onStatusChange("partial")}
          className={`cursor-pointer border rounded-lg p-3 transition-all ${
            activeStatus === "partial"
              ? "bg-amber-500/10 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
              : "bg-surface hover:bg-surface-hover border-border opacity-70"
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                activeStatus === "partial"
                  ? "border-amber-500"
                  : "border-gray-500"
              }`}
            >
              {activeStatus === "partial" && (
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-in zoom-in-50" />
              )}
            </div>
            <span
              className={
                activeStatus === "partial"
                  ? "text-amber-400 font-bold text-sm"
                  : "text-text-muted text-sm"
              }
            >
              بەشێک (Partial)
            </span>
          </div>

          {activeStatus === "partial" && (
            <div className="mr-7 space-y-3 animate-in fade-in slide-in-from-top-2">
              <div>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => onPaidAmountChange(e.target.value)}
                  className={`${inputBaseClass} border-amber-500/30 focus:border-amber-500 text-amber-500 font-mono`}
                  placeholder="بڕی پارە بە دینار..."
                  autoComplete="off"
                />
              </div>
              <div className="flex justify-between items-center bg-surface p-2.5 rounded-lg border border-red-500/20">
                <span className="text-red-400 text-xs font-bold">
                  ماوە (قەرز):
                </span>
                <span className="text-red-500 font-mono font-bold text-sm">
                  {calculateRemaining().toLocaleString()} IQD
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Not Paid */}
        <div
          onClick={() => onStatusChange("not_paid")}
          className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${
            activeStatus === "not_paid"
              ? "bg-red-500/10 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
              : "bg-surface hover:bg-surface-hover border-border opacity-70"
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
              activeStatus === "not_paid" ? "border-red-500" : "border-gray-500"
            }`}
          >
            {activeStatus === "not_paid" && (
              <div className="w-2 h-2 bg-red-500 rounded-full animate-in zoom-in-50" />
            )}
          </div>
          <span
            className={
              activeStatus === "not_paid"
                ? "text-red-400 font-bold text-sm"
                : "text-text-muted text-sm"
            }
          >
            پێنەدراو (قەرز)
          </span>
        </div>
      </div>
    </div>
  );
};
