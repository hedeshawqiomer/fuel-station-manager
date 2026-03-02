import React from "react";

// --- SAFE STATUS BADGE ---
// This safely checks "Paid", "paid", "PAID" etc.
const StatusBadge = ({ transaction }) => {
  const rawStatus = transaction.status || transaction.Status || "";
  const s = rawStatus.toString().toLowerCase().trim();

  const styles =
    s === "paid"
      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      : s === "partial"
        ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
        : "bg-rose-500/10 text-rose-500 border-rose-500/20";

  const label = s === "paid" ? "پێدراو" : s === "partial" ? "بەشێک" : "قەرز";

  return (
    <span
      className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-wider ${styles}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
