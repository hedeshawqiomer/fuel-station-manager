import React from "react";
import { User, FileText, Calendar, Edit } from "lucide-react";

const CustomerDebtCard = ({ loan, isPartial, paid, remaining, onEditClick }) => {
  return (
    <div className="card-base shadow-md group hover:border-primary transition-all relative hover:-translate-y-1">
      <div className="p-4 border-b border-border flex justify-between items-center bg-surface-hover">
        <div className="flex items-center gap-2">
          <User size={18} className="text-purple-400" />
          <span className="text-primary font-bold text-sm">
            {loan.customer}
          </span>
        </div>
        <div
          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
            isPartial
              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
              : "bg-red-500/10 text-red-500 border-red-500/20"
          }`}
        >
          {isPartial ? "بەشێک" : "پێنەدراو"}
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2">
        <div className="text-text-muted text-sm">⛽ {loan.fuel}</div>
        <div className="text-text-muted text-sm">
          بڕ:{" "}
          <span className="text-text-main">
            {loan.qty} {loan.unit}
          </span>
        </div>
        <div className="text-text-muted text-sm">
          نرخی گشتی:{" "}
          <span className="text-text-main font-mono">
            {Number(loan.total).toLocaleString()} IQD
          </span>
        </div>
        {isPartial && (
          <div className="text-sm text-green-500 font-bold">
            پێدراو: {paid.toLocaleString()} IQD
          </div>
        )}
        <div className="mt-2 bg-surface-active border border-border rounded-lg p-3 flex justify-between items-center">
          <span className="text-xs text-text-muted">ماوە بۆ دان:</span>
          <span className="text-red-500 font-bold font-mono text-lg">
            {remaining.toLocaleString()}
          </span>
        </div>
        {loan.note && (
          <div className="mt-2 bg-background border border-border p-2.5 rounded-lg flex gap-2 items-start">
            <FileText size={14} className="text-text-muted mt-0.5 shrink-0" />
            <p className="text-xs text-text-muted leading-relaxed whitespace-pre-wrap">
              {loan.note}
            </p>
          </div>
        )}
      </div>
      <div className="p-3 border-t border-border flex justify-between items-center bg-surface">
        <span className="text-text-muted text-xs flex items-center gap-1">
          <Calendar size={12} /> {loan.date}
        </span>
        <button
          onClick={() => onEditClick(loan)}
          className="btn-primary px-3 py-1.5 text-xs font-bold h-auto"
        >
          <Edit size={12} /> گۆڕین
        </button>
      </div>
    </div>
  );
};

export default CustomerDebtCard;
