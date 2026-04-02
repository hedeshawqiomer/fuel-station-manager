import React from "react";

// --- BULLETPROOF STATUS BADGE ---
// Handles every status string variant across the entire system
const StatusBadge = ({ transaction }) => {
  const rawStatus = (
    transaction.paymentStatus || transaction.status || transaction.Status || ""
  ).toString().toLowerCase().trim();

  // Normalize all known variants into three canonical states
  const isPaid = rawStatus === "paid" || rawStatus === "full_paid";
  const isPartial = rawStatus === "partial";
  // everything else (not_paid, not paid, credit, empty) = unpaid

  const styles = isPaid
    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
    : isPartial
      ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
      : "bg-rose-500/10 text-rose-500 border-rose-500/20";

  const label = isPaid ? "پێدراو" : isPartial ? "بەشێک" : "قەرز";

  return (
    <span
      className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-wider ${styles}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
