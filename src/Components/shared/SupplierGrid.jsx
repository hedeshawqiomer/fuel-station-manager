import React from "react";
import { User, Wallet, History, AlertCircle } from "lucide-react";

export default function SupplierGrid({
  filteredSuppliers,
  onPayDebt,
  onViewHistory,
}) {
  if (filteredSuppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-text-muted">
        <User size={48} className="mb-4 opacity-50" />
        <p>هیچ دابینکەرێک نەدۆزرایەوە</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredSuppliers.map((supplier) => {
        const isOwed = supplier.balanceIqd > 0;
        return (
          <div
            key={supplier.id}
            className={`bg-surface p-4 rounded-xl border transition-all ${
              isOwed
                ? "border-red-500/30 shadow-red-500/5"
                : "border-border hover:border-primary/30"
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${isOwed ? "bg-red-500/10 text-red-400" : "bg-primary/10 text-primary"}`}
                >
                  <User size={20} />
                </div>
                <div>
                  <h4 className="text-text-main font-bold text-sm truncate max-w-[150px]">
                    {supplier.name}
                  </h4>
                  <span className="text-text-muted text-xs">
                    {supplier.phone || "بێ ژمارە"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-surface-active/50 rounded-lg p-3 border border-border/50 flex flex-col gap-1 mb-4">
              <span className="text-text-muted text-[10px]">
                کۆی قەرز لەسەرمان
              </span>
              <span
                className={`font-mono font-bold text-lg ${isOwed ? "text-red-400" : "text-emerald-400"}`}
              >
                {supplier.balanceIqd.toLocaleString()} IQD
              </span>
            </div>

            <div className="flex gap-2 isolate">
              <button
                onClick={() => onPayDebt(supplier)}
                className={`flex-1 flex justify-center items-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                  isOwed
                    ? "bg-red-500 text-text-main hover:bg-red-600"
                    : "bg-surface-active text-text-muted cursor-not-allowed border border-border/50 opacity-50"
                }`}
                disabled={!isOwed}
              >
                <Wallet size={14} /> پارەدان
              </button>

              <button
                onClick={() => onViewHistory(supplier)}
                className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-surface-active hover:bg-surface-hover text-text-main border border-border rounded-lg text-xs font-bold transition-colors"
              >
                <History size={14} /> مێژوو
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
