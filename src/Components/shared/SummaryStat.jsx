import React from "react";

const SummaryStat = ({ label, value, sub, icon, isWarning }) => (
  <div className="bg-surface-hover border border-border rounded-lg p-3 text-center transition-transform hover:scale-105">
    <div
      className={`text-xl font-black mb-1 ${isWarning ? "text-amber-500" : "text-primary"}`}
    >
      {value}
    </div>
    <div className="text-text-muted text-xs flex justify-center items-center gap-1">
      {icon} {label}
    </div>
    <div className="text-[10px] text-text-muted mt-1">{sub}</div>
  </div>
);

export default SummaryStat;
