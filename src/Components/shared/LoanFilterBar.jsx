import React from "react";
import { Banknote, Filter, X } from "lucide-react";

export default function LoanFilterBar({
  filter,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
}) {
  const hasDateFilter = startDate || endDate;

  return (
    <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2 text-text-main">
          <Banknote className="text-primary" /> قەرزەکان
        </h1>
        <span className="text-text-muted text-sm mt-1 block">
          {filter === "All" ? "قەرزەکانی هەموو کڕیاران" : `قەرزەکان ـ ${filter}`}
        </span>
      </div>

      <div
        className={`flex flex-wrap items-center gap-3 p-2 rounded-xl border transition-all ${
          hasDateFilter
            ? "bg-primary/5 border-primary"
            : "bg-surface-hover border-border"
        }`}
      >
        <div className="flex items-center gap-2 px-2 text-text-muted">
          <Filter
            size={16}
            className={hasDateFilter ? "text-primary" : "text-text-muted"}
          />
          <span className="text-xs font-bold hidden sm:inline">فیلتەر:</span>
        </div>
        <div className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-1.5 min-w-[140px]">
          <span className="text-[10px] text-text-muted font-bold">لە</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-transparent text-text-main text-xs border-none p-0 h-auto focus:ring-0 w-full"
          />
        </div>
        <div className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-1.5 min-w-[140px]">
          <span className="text-[10px] text-text-muted font-bold">تا</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-transparent text-text-main text-xs border-none p-0 h-auto focus:ring-0 w-full"
          />
        </div>
        {hasDateFilter && (
          <button
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-1.5 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
