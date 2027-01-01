import React, { useEffect } from "react";
import {
  X,
  Receipt,
  Calendar,
  User,
  Droplet,
  Tag,
  StickyNote,
  Coins,
  Wallet,
} from "lucide-react";

const TransactionDetailsModal = ({ isOpen, onClose, transaction }) => {
  // --- 1. Close on ESC Key ---
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleEsc);
    }
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // --- 2. Safety Check ---
  if (!isOpen || !transaction) return null;

  // --- 3. Calculations ---
  const totalAmount = Number(transaction.total) || 0;
  const paidAmount = Number(transaction.paid) || 0;
  const remainingAmount = Math.max(0, totalAmount - paidAmount);

  const unitPrice =
    Number(transaction.price) ||
    (Number(transaction.qty) > 0
      ? Math.round(totalAmount / Number(transaction.qty))
      : 0);

  // --- 4. Status Config ---
  const getStatusConfig = () => {
    if (transaction.status === "paid" || remainingAmount === 0) {
      return {
        label: "پێدراو (PAID)",
        statusKey: "paid",
        color: "text-emerald-500",
        borderColor: "border-emerald-500",
        bgColor: "bg-emerald-500/10",
      };
    } else if (paidAmount > 0) {
      return {
        label: "بەشێک (PARTIAL)",
        statusKey: "partial",
        color: "text-amber-500",
        borderColor: "border-amber-500",
        bgColor: "bg-amber-500/10",
      };
    } else {
      return {
        label: "پێنەدراو (UNPAID)",
        statusKey: "unpaid",
        color: "text-rose-500",
        borderColor: "border-rose-500",
        bgColor: "bg-rose-500/10",
      };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className="fixed inset-0 z-[1070] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 text-right overflow-y-auto"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-2xl w-full max-w-4xl shadow-2xl relative animate-in zoom-in-95 duration-200 flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* --- Header --- */}
        <div className="bg-surface-active p-4 border-b border-border flex justify-between items-center shrink-0 rounded-t-2xl relative z-20">
          <div className="flex items-center gap-3">
            <div className="bg-surface-hover p-2 rounded-lg border border-border">
              <Receipt size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="text-text-main font-bold text-lg">پسوڵەی فرۆشتن</h3>
              <span className="text-[10px] text-text-muted font-mono tracking-wider">
                ID: #{transaction.id}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="bg-surface-hover p-2 rounded-full hover:bg-surface-active/80 text-text-muted hover:text-text-main transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* --- Body --- */}
        <div className="p-5 relative overflow-hidden rounded-b-2xl">
          {/* Status Stamp */}
          <div
            className={`absolute top-4 left-6 border-4 ${config.borderColor} ${config.color} font-black text-xs px-3 py-1 -rotate-12 opacity-15 rounded uppercase tracking-[0.2em] pointer-events-none select-none z-0 scale-125 origin-top-left`}
          >
            {config.statusKey}
          </div>

          <div className="flex flex-col lg:flex-row gap-4 relative z-10">
            {/* === LEFT COLUMN (Money & Note) === */}
            <div className="flex-1 flex flex-col gap-3 order-2 lg:order-1">
              {/* Payment Summary Box */}
              <div className="bg-surface-active border border-border rounded-xl overflow-hidden">
                {/* Total */}
                <div className="flex justify-between items-center p-3.5 bg-primary/5 border-b border-border">
                  <span className="text-text-muted font-bold text-base">
                    کۆی گشتی
                  </span>
                  <span className="text-xl font-black text-text-main font-mono tracking-tight">
                    {totalAmount.toLocaleString()}{" "}
                    <span className="text-xs text-primary font-bold">
                      IQD
                    </span>
                  </span>
                </div>

                {/* Paid */}
                <div className="flex justify-between items-center p-3.5 text-[15px] border-b border-border">
                  <span className="text-text-muted font-medium">بڕی دراو</span>
                  <span
                    className={`font-mono font-bold ${
                      paidAmount > 0 ? "text-emerald-400" : "text-text-muted"
                    }`}
                  >
                    {paidAmount.toLocaleString()} IQD
                  </span>
                </div>

                {/* Remaining */}
                {remainingAmount > 0 ? (
                  <div className="flex justify-between items-center p-3.5 text-[15px] bg-red-500/10">
                    <span className="text-red-400 font-bold flex items-center gap-2">
                      ماوە (قەرز)
                    </span>
                    <span className="text-red-500 font-mono font-black text-base">
                      {remainingAmount.toLocaleString()} IQD
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center p-3.5 text-sm bg-emerald-500/5">
                    <span className="text-emerald-500 font-bold text-sm">
                      هەمووی دراوە (پاککراوەتەوە)
                    </span>
                    <Wallet size={18} className="text-emerald-500" />
                  </div>
                )}
              </div>

              {/* Note Section (COMPACT VERSION) */}
              <div className="bg-surface-hover p-4 rounded-xl border border-border relative min-h-[88px]">
                <div className="absolute -top-3 right-4 bg-surface-active px-2.5 py-0.5 text-xs font-semibold text-text-muted border border-border rounded flex items-center gap-1.5">
                  <StickyNote size={12} /> تێبینی (Note)
                </div>
                <div className="mt-2">
                  {transaction.note ? (
                    <p className="text-text-main text-[15px] leading-relaxed break-words whitespace-pre-wrap text-start">
                      {transaction.note}
                    </p>
                  ) : (
                    <div className="flex items-center justify-center text-text-muted text-sm py-2">
                      هیچ تێبینییەک نییە
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* === RIGHT COLUMN (Details) === */}
            <div className="flex-1 flex flex-col gap-3 order-1 lg:order-2">
              {/* Customer Profile */}
              <div className="text-center bg-surface-active p-4 rounded-xl border border-border">
                <div className="w-16 h-16 bg-gradient-to-b from-surface-hover to-surface-active rounded-full flex items-center justify-center mx-auto mb-3 border border-border shadow-inner">
                  <User size={32} className="text-text-muted" />
                </div>
                <h2 className="text-xl font-bold text-text-main mb-1.5">
                  {transaction.customer}
                </h2>
                <div className="flex items-center justify-center gap-2 text-sm text-text-muted">
                  <span className="flex items-center gap-1.5 bg-surface px-2.5 py-1 rounded border border-border">
                    <Calendar size={14} /> {transaction.date}
                  </span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-active p-3.5 rounded-xl border border-border flex flex-col items-center justify-center text-center">
                  <span className="text-text-muted text-xs font-semibold mb-1.5 flex items-center gap-1">
                    <Droplet size={12} /> سووتەمەنی
                  </span>
                  <div className="font-bold text-text-main text-base">
                    {transaction.fuel}
                    <span className="text-text-muted text-xs font-medium block mt-0.5">
                      ({transaction.brand})
                    </span>
                  </div>
                </div>

                <div className="bg-surface-active p-3.5 rounded-xl border border-border flex flex-col items-center justify-center text-center">
                  <span className="text-text-muted text-xs font-semibold mb-1.5 flex items-center gap-1">
                    <Tag size={12} /> بڕ
                  </span>
                  <div className="font-bold text-text-main text-base">
                    <span className="font-mono">
                      {Number(transaction.qty).toLocaleString()}
                    </span>{" "}
                    <span className="text-primary text-sm font-bold">
                      {transaction.unit}
                    </span>
                  </div>
                </div>

                <div className="col-span-2 bg-surface-active p-3.5 rounded-xl border border-border flex flex-col items-center justify-center text-center">
                  <span className="text-text-muted text-xs font-semibold mb-1.5 flex items-center gap-1">
                    <Coins size={12} /> نرخی یەکە
                  </span>
                  <div className="font-bold text-text-main text-lg font-mono">
                    {Number(unitPrice).toLocaleString()}{" "}
                    <span className="text-text-muted text-xs">IQD</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailsModal;
