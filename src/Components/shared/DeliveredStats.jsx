import React from "react";
import SummaryStat from "./SummaryStat";
import { Grid, Banknote, CheckCircle, AlertTriangle } from "lucide-react";

export default function DeliveredStats({
  filteredCount,
  totalAmount,
  totalPaid,
  totalRemaining,
}) {
  return (
    <div className="card-base p-5 mb-5 shadow-lg grid grid-cols-1 md:grid-cols-4 gap-4 bg-gradient-to-br from-surface-hover to-surface">
      <SummaryStat
        label="کۆی فرۆشتن"
        value={filteredCount}
        sub="وەسڵ"
        icon={<Grid size={16} />}
      />
      <SummaryStat
        label="کۆی نرخ (IQD)"
        value={totalAmount.toLocaleString()}
        sub="داهات"
        icon={<Banknote size={16} />}
      />
      <SummaryStat
        label="پێدراو (IQD)"
        value={totalPaid.toLocaleString()}
        sub="کاش"
        icon={<CheckCircle size={16} />}
      />
      {totalRemaining > 0 && (
        <SummaryStat
          label="ماوە (IQD)"
          value={totalRemaining.toLocaleString()}
          sub="قەرز"
          icon={<AlertTriangle size={16} />}
          isWarning
        />
      )}
    </div>
  );
}
