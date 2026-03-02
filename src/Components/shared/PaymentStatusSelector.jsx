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

  return (
    <div className="bg-surface-active/50 border border-border rounded-xl p-5 relative pt-7">
      <h6 className="text-primary font-bold text-xs absolute -top-2.5 right-4 bg-surface-hover px-2 border border-border rounded flex items-center gap-1">
        <Wallet size={12} /> شێوازی پارەدان
      </h6>
      <div className="flex flex-col gap-3">
        {/* Paid */}
        <div
          onClick={() => onStatusChange("paid")}
          className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${
            paymentStatus === "paid"
              ? "bg-green-500/10 border-green-500"
              : "bg-surface hover:bg-surface-hover border-border"
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
              paymentStatus === "paid" ? "border-green-500" : "border-gray-500"
            }`}
          >
            {paymentStatus === "paid" && (
              <div className="w-2 h-2 bg-green-500 rounded-full" />
            )}
          </div>
          <span
            className={
              paymentStatus === "paid"
                ? "text-green-400 font-bold text-sm"
                : "text-gray-400 text-sm"
            }
          >
            پێدراو (Paid)
          </span>
        </div>

        {/* Partial */}
        <div
          onClick={() => onStatusChange("partial")}
          className={`cursor-pointer border rounded-lg p-3 transition-all ${
            paymentStatus === "partial"
              ? "bg-amber-500/10 border-amber-500"
              : "bg-surface hover:bg-surface-hover border-border"
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                paymentStatus === "partial"
                  ? "border-amber-500"
                  : "border-gray-500"
              }`}
            >
              {paymentStatus === "partial" && (
                <div className="w-2 h-2 bg-amber-500 rounded-full" />
              )}
            </div>
            <span
              className={
                paymentStatus === "partial"
                  ? "text-amber-400 font-bold text-sm"
                  : "text-gray-400 text-sm"
              }
            >
              بەشێک (Partial)
            </span>
          </div>

          {paymentStatus === "partial" && (
            <div className="mr-7 space-y-3 animate-in slide-in-from-top-1">
              <div>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => onPaidAmountChange(e.target.value)}
                  className={`${inputBaseClass} border-amber-500/30 focus:border-amber-500`}
                  placeholder="بڕی پارە..."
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
          onClick={() => onStatusChange("Not Paid")}
          className={`cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${
            paymentStatus === "Not Paid"
              ? "bg-red-500/10 border-red-500"
              : "bg-surface hover:bg-surface-hover border-border"
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
              paymentStatus === "Not Paid" ? "border-red-500" : "border-gray-500"
            }`}
          >
            {paymentStatus === "Not Paid" && (
              <div className="w-2 h-2 bg-red-500 rounded-full" />
            )}
          </div>
          <span
            className={
              paymentStatus === "Not Paid"
                ? "text-red-400 font-bold text-sm"
                : "text-gray-400 text-sm"
            }
          >
            پێنەدراو (Credit)
          </span>
        </div>
      </div>
    </div>
  );
};
