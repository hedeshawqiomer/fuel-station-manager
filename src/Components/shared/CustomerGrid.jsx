import React from "react";
import { Users, Phone, Trash2 } from "lucide-react";
import Spinner from "../ui/Spinner";

export default function CustomerGrid({
  filteredCustomers,
  handleDelete,
  deletingId,
  onPayDebt,
  onViewHistory,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredCustomers.length === 0 ? (
        <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl bg-surface-hover">
          <Users
            size={48}
            className="mx-auto text-text-muted mb-3 opacity-50"
          />
          <p className="text-text-muted font-medium">هیچ کڕیارێک نەدۆزرایەوە</p>
        </div>
      ) : (
        filteredCustomers.map((c) => {
          const hasDebt = Number(c.balance) > 0;
          return (
            <div
              key={c.id}
              className={`card-base p-4 flex justify-between items-center group transition-all shadow-md ${hasDebt ? "border-red-500/20 hover:border-red-500/50" : "hover:border-primary/50 hover:-translate-y-1"}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${hasDebt ? "bg-red-500/10 text-red-400 border-red-500/20 group-hover:border-red-500 hover:bg-red-500/20" : "bg-surface-active text-text-muted border-border group-hover:border-primary group-hover:text-primary hover:bg-primary/20"}`}
                  onClick={() => onViewHistory(c)}
                  title="مێژووی مامەڵەکان"
                >
                  <Users size={20} />
                </div>
                <div>
                  <h3
                    className="font-bold text-lg text-text-main cursor-pointer hover:text-primary transition-colors"
                    onClick={() => onViewHistory(c)}
                  >
                    {c.name}
                  </h3>
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    <div className="flex items-center gap-1.5 text-text-muted text-sm">
                      <Phone size={12} className="text-primary" />
                      <span dir="ltr" className="font-mono">
                        {c.phone || "---"}
                      </span>
                    </div>
                    {hasDebt && (
                      <div className="text-xs font-bold text-red-400 mt-1 flex items-center gap-1">
                        <span className="text-[10px] text-text-muted">
                          قەرز:
                        </span>
                        <span className="font-mono">
                          {Number(c.balance).toLocaleString()} IQD
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                {hasDebt && (
                  <button
                    onClick={() => onPayDebt(c)}
                    className="text-emerald-500 hover:text-text-main bg-emerald-500/10 hover:bg-emerald-500 p-2 px-3 rounded-lg transition-all text-xs font-bold w-full text-center"
                    title="دانەوەی قەرز (پارەدان)"
                  >
                    پارەدان
                  </button>
                )}
                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => onViewHistory(c)}
                    className="text-blue-400 hover:text-text-main bg-blue-500/10 hover:bg-blue-500 p-2 flex-1 rounded-lg transition-all text-xs font-bold flex items-center justify-center"
                    title="مێژوو (History)"
                  >
                    مێژوو
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    className="text-text-muted hover:text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all flex items-center justify-center bg-surface-active disabled:opacity-50"
                    title="سڕینەوە (Delete)"
                  >
                    {deletingId === c.id ? (
                      <Spinner size={16} />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
