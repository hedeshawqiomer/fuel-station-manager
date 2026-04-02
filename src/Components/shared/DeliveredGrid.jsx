import React from "react";
import { SearchX } from "lucide-react";
import { TransactionCard } from "./TransactionCard";

export default function DeliveredGrid({
  filteredTransactions,
  triggerPrint,
  handleViewDetails,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {filteredTransactions.length === 0 ? (
        <div className="col-span-full border-2 border-dashed border-border rounded-xl p-12 text-center text-text-muted bg-surface-hover/50 flex flex-col items-center">
          <SearchX size={48} className="text-text-muted mb-3 opacity-50" />
          <h5 className="font-bold text-text-muted">
            هیچ فرۆشتنێک نەدۆزرایەوە!
          </h5>
        </div>
      ) : (
        filteredTransactions.map((t) => {
          // SAFE STATUS CHECK — handles all variants
          const rawStatus = (t.paymentStatus || t.status || t.Status || "").toString().toLowerCase().trim();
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

          return (
            <TransactionCard
              key={t.id}
              transaction={t}
              badgeClass={badgeClass}
              badgeText={badgeText}
              onPrint={() => triggerPrint(t)}
              onViewDetails={() => handleViewDetails(t)}
            />
          );
        })
      )}
    </div>
  );
}
