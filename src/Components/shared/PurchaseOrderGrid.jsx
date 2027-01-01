import React from "react";
import { SearchX, Edit, Trash2, Package, Wallet } from "lucide-react";

export default function PurchaseOrderGrid({
  purchaseOrders,
  onEdit,
  onDelete,
  onPay,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 min-w-0">
      {purchaseOrders.length === 0 ? (
        <div className="col-span-full border-2 border-dashed border-border rounded-xl p-12 text-center text-text-muted bg-surface-hover/50 flex flex-col items-center">
          <SearchX size={48} className="text-text-muted mb-3 opacity-50" />
          <h5 className="font-bold text-text-muted">هیچ کڕینێک نەدۆزرایەوە!</h5>
        </div>
      ) : (
        purchaseOrders.map((po) => {
          const rawStatus = (po.paymentStatus || "")
            .toString()
            .toLowerCase()
            .trim();
          const isPaid = rawStatus === "paid" || rawStatus === "full_paid";
          const isPartial = rawStatus === "partial";

          let badgeClass = "";
          let badgeText = "";

          if (isPaid) {
            badgeClass =
              "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            badgeText = "پێدراو";
          } else if (isPartial) {
            badgeClass = "bg-amber-500/10 text-amber-500 border-amber-500/20";
            badgeText = "بەشێک";
          } else {
            badgeClass = "bg-red-500/10 text-red-500 border-red-500/20";
            badgeText = "پێنەدراو";
          }

          const dateStr = po.dateUnix
            ? new Date(Number(po.dateUnix)).toLocaleDateString("en-GB")
            : "N/A";

          return (
            <div
              key={po.id}
              className="bg-surface p-3 sm:p-4 rounded-xl border border-border hover:border-primary/30 transition-all shadow-sm min-w-0"
            >
              <div className="flex justify-between items-start mb-3 gap-2 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Package size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-text-main font-bold text-sm truncate max-w-[180px]">
                      {po.supplierName || "نەناسراو"}
                    </h4>
                    <span className="text-text-muted text-xs">
                      {po.fuelType} • {dateStr}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${badgeClass}`}
                >
                  {badgeText}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                <div className="bg-surface-active rounded-lg p-2 flex flex-col items-center border border-border/50">
                  <span className="text-text-muted text-[10px] mb-1">
                    بڕی هاتوو
                  </span>
                  <span className="font-bold text-text-main">
                    {po.quantity.toLocaleString()} {po.fuelBrand}
                  </span>
                </div>
                <div className="bg-surface-active rounded-lg p-2 flex flex-col items-center border border-border/50">
                  <span className="text-text-muted text-[10px] mb-1">
                    کۆی گشتی (IQD)
                  </span>
                  <span className="font-bold text-text-main font-mono">
                    {po.totalCost.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                {!isPaid && onPay && (
                  <button
                    onClick={() => onPay(po)}
                    className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 rounded-lg text-xs font-bold transition-colors"
                    title="دانەوەی ئەم پسوڵەیە"
                  >
                    <Wallet size={14} /> پارەدان
                  </button>
                )}
                <button
                  onClick={() => onEdit(po)}
                  className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-surface-active hover:bg-surface-hover text-text-main border border-border rounded-lg text-xs font-bold transition-colors"
                >
                  <Edit size={14} /> دەستکاریکردن
                </button>
                <button
                  onClick={() => onDelete(po)}
                  className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-lg text-xs font-bold transition-colors"
                >
                  <Trash2 size={14} /> سڕینەوە
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
