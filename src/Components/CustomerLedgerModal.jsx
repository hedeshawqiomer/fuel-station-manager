import React, { useMemo } from "react";
import { X, History, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useSelector } from "react-redux";

const CustomerLedgerModal = ({ isOpen, onClose, customer }) => {
  const transactions = useSelector((state) => state.data.transactions);
  const repayments = useSelector((state) => state.data.repayments);

  const timeline = useMemo(() => {
    if (!customer) return [];

    // Filter relevant records
    const custTx = transactions.filter((t) => t.customerId === customer.id);
    const custRp = repayments.filter((r) => r.customerId === customer.id);

    // Normalize formatting
    const txEvents = custTx
      .map((tx) => ({
        id: `tx-${tx.id}`,
        type: "SALE",
        amount: Number(tx.totalAmount) - Number(tx.paidAmount),
        dateUnix: Number(tx.dateUnix),
        rawTimestamp: tx.dateUnix,
        label: `کڕینی ${tx.qty} ${tx.unit} ${tx.fuel || ""}`,
        isPositive: false,
      }))
      // Only show transactions that actually created debt (Unpaid or Partial)
      .filter((tx) => tx.amount > 0);

    const rpEvents = custRp.map((rp) => ({
      id: `rp-${rp.id}`,
      type: "REPAYMENT",
      amount: Number(rp.amount),
      dateUnix: Number(rp.dateUnix),
      rawTimestamp: rp.dateUnix,
      label: rp.note || "وردەکاری دیارینەکراوە",
      isPositive: true,
    }));

    // Merge & Sort newest to oldest
    return [...txEvents, ...rpEvents].sort((a, b) => b.dateUnix - a.dateUnix);
  }, [transactions, repayments, customer]);

  if (!isOpen || !customer) return null;

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-right"
      dir="rtl"
    >
      <div className="bg-surface border border-border rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-border bg-surface text-text-main rounded-t-xl shrink-0">
          <h5 className="font-bold flex items-center gap-2 text-emerald-400">
            <History size={20} /> مێژووی قەرز و مامەڵەکان - {customer.name}
          </h5>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-text-main"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4 bg-surface-active/30 border-b border-border shrink-0 flex justify-between items-center">
          <div>
            <p className="text-sm text-text-muted">کۆی قەرزی ماوەی ئێستا:</p>
          </div>
          <div className="text-red-400 font-mono font-bold text-2xl">
            {Number(customer.balance).toLocaleString()} IQD
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
          {timeline.length === 0 ? (
            <div className="text-center text-text-muted py-10 opacity-60">
              هیچ مامەڵەیەک نەدۆزرایەوە بۆ ئەم کڕیارە
            </div>
          ) : (
            timeline.map((event) => (
              <div
                key={event.id}
                className="bg-surface-active/50 border border-border rounded-lg p-4 flex justify-between items-center hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      event.isPositive
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                        : "bg-red-500/10 border-red-500/30 text-red-400"
                    }`}
                  >
                    {event.isPositive ? (
                      <ArrowUpRight size={20} />
                    ) : (
                      <ArrowDownRight size={20} />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-text-main">
                      {event.isPositive
                        ? "پارەدان (کاش)"
                        : "وەرگرتنی سووتەمەنی"}
                    </h4>
                    <p className="text-xs text-text-muted mt-1">
                      {event.label}
                    </p>
                    <p className="text-[10px] text-text-muted mt-1 opacity-70">
                      {new Date(event.dateUnix).toLocaleString("en-GB")}
                    </p>
                  </div>
                </div>
                <div
                  className={`font-mono font-bold text-base ${
                    event.isPositive ? "text-emerald-400" : "text-red-400"
                  }`}
                  dir="ltr"
                >
                  {event.isPositive ? "+" : "-"}
                  {event.amount.toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerLedgerModal;
