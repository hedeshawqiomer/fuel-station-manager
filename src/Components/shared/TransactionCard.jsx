import React from "react";
import { User, Calendar, Printer, Eye } from "lucide-react";

export const TransactionCard = ({
  transaction: t,
  badgeClass,
  badgeText,
  onPrint,
  onViewDetails,
}) => {
  return (
    <div className="card-base relative hover:-translate-y-1 hover:border-primary transition-all shadow-lg group">
      <div className="p-4 border-b border-border flex justify-between items-center bg-surface-hover">
        <div className="flex items-center gap-2">
          <User size={18} className="text-purple-400" />
          <span className="text-text-main font-bold">{t.customer}</span>
        </div>
        <div
          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badgeClass}`}
        >
          {badgeText}
        </div>
      </div>
      <div className="p-4 space-y-2 text-sm text-text-muted">
        <div className="flex justify-between">
          <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-[10px] font-bold">
            {t.fuel}
          </span>
          <span className="text-text-main">
            {t.qty} {t.unit}
          </span>
        </div>
        <div className="flex justify-between border-t border-border pt-2 mt-2">
          <span>گشتی:</span>{" "}
          <span className="text-primary font-bold font-mono">
            {Number(t.total).toLocaleString()} IQD
          </span>
        </div>
      </div>
      <div className="p-3 bg-surface border-t border-border flex justify-between items-center">
        <span className="text-text-muted text-xs flex items-center gap-1">
          <Calendar size={12} /> {t.date}
        </span>
        <div className="flex gap-2">
          <button
            onClick={onPrint}
            className="btn-secondary px-3 py-1 text-xs h-auto flex items-center gap-1.5 hover:text-primary hover:border-primary"
            title="Print Receipt"
          >
            <Printer size={12} />
          </button>
          <button
            onClick={onViewDetails}
            className="btn-primary px-3 py-1 text-xs h-auto flex items-center gap-1.5"
          >
            <Eye size={12} /> وەسڵ
          </button>
        </div>
      </div>
    </div>
  );
};
