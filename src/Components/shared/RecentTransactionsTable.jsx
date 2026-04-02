import React from "react";
import { ShoppingBag, Eye, Calendar as CalendarIcon } from "lucide-react";
import StatusBadge from "./StatusBadge";

export const RecentTransactionsTable = ({ transactions, onViewDetails }) => {
  return (
    <div className="card-base shadow-xl">
      <div className="p-5 border-b border-border flex justify-between items-center bg-surface-hover">
        <h3 className="font-bold text-text-main flex items-center gap-2">
          <ShoppingBag size={18} className="text-primary" /> لیستی فرۆشتنەکان{" "}
          <span className="bg-border text-text-muted text-[10px] px-2 py-0.5 rounded-full font-mono">
            {transactions.length}
          </span>
        </h3>
      </div>
      <div className="overflow-x-auto">
        {transactions.length > 0 ? (
          <table className="w-full text-right">
            <thead className="bg-surface-active text-xs text-text-muted uppercase font-bold border-b border-border">
              <tr>
                <th className="px-6 py-4">کڕیار</th>
                <th className="px-6 py-4">سووتەمەنی</th>
                <th className="px-6 py-4">بڕ</th>
                <th className="px-6 py-4">نرخ</th>
                <th className="px-6 py-4">دۆخ</th>
                <th className="px-6 py-4 text-center">کردار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-surface-hover transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-main">
                      {tx.customer}
                    </div>
                    <div className="text-[10px] text-text-muted font-mono">
                      #{tx.id.substring(0, 8)}...
                    </div>
                  </td>
                  <td className="px-6 py-4 text-text-main font-bold">
                    {tx.fuel}{" "}
                    <span className="text-text-muted text-xs font-normal">
                      ({tx.brand})
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-text-main">
                    {tx.qty}{" "}
                    <span className="text-primary text-xs font-bold">
                      {tx.unit}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-text-main">
                    {Number(tx.total).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge transaction={tx} />
                  </td>
                  <td className="px-6 py-4 flex justify-center">
                    <button
                      onClick={() => onViewDetails(tx)}
                      className="p-2 hover:bg-surface-active rounded-lg text-text-muted hover:text-text-main transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="py-16 text-center">
            <div className="w-16 h-16 bg-surface-hover rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
              <CalendarIcon size={30} className="text-text-muted" />
            </div>
            <p className="text-text-muted">هیچ داتایەک نییە بۆ ئەم بەروارە</p>
          </div>
        )}
      </div>
    </div>
  );
};
