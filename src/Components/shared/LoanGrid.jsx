import React from "react";
import CustomerDebtCard from "./CustomerDebtCard";
import { SearchX, CheckCircle } from "lucide-react";

export default function LoanGrid({ filteredLoans, hasDateFilter, onEditClick }) {
  const normalize = (str) => (str ? str.toString().trim().toLowerCase() : "");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {filteredLoans.length === 0 ? (
        <div className="col-span-full border-2 border-dashed border-border rounded-xl p-12 text-center text-text-muted bg-surface-hover/50 flex flex-col items-center">
          {hasDateFilter ? (
            <>
              <SearchX size={48} className="mb-4 text-text-muted opacity-50" />
              <h5 className="font-bold text-text-muted">
                هیچ ئەنجامێک نەدۆزرایەوە
              </h5>
            </>
          ) : (
            <>
              <CheckCircle size={48} className="mb-4 text-green-500/50" />
              <h5 className="font-bold text-text-muted">هیچ قەرزێک نییە!</h5>
            </>
          )}
        </div>
      ) : (
        filteredLoans.map((loan) => {
          const s = normalize(loan.status || loan.Status);
          const isPartial = s === "partial";
          const paid = Number(loan.paid) || 0;
          const remaining = Number(loan.total) - paid;
          return (
            <CustomerDebtCard
              key={loan.id}
              loan={loan}
              isPartial={isPartial}
              paid={paid}
              remaining={remaining}
              onEditClick={() => onEditClick(loan)}
            />
          );
        })
      )}
    </div>
  );
}
