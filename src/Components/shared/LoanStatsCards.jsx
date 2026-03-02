import React from "react";
import { User, Coins, Wallet, ArrowUpRight } from "lucide-react";

export default function LoanStatsCards({
  uniqueDebtors,
  totalLoansCount,
  totalDebt,
}) {
  return (
    <div className="bg-surface border border-border rounded-2xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-border shadow-lg overflow-hidden">
      <div className="p-5 flex items-center gap-4 hover:bg-surface-hover transition-colors group">
        <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
          <User size={24} />
        </div>
        <div>
          <div className="text-text-muted text-xs font-bold mb-0.5 uppercase tracking-wide">
            ژمارەی قەرزداران
          </div>
          <div className="text-2xl font-black text-text-main">
            {uniqueDebtors}
          </div>
        </div>
      </div>
      <div className="p-5 flex items-center gap-4 hover:bg-surface-hover transition-colors group">
        <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
          <Coins size={24} />
        </div>
        <div>
          <div className="text-text-muted text-xs font-bold mb-0.5 uppercase tracking-wide">
            ژمارەی قەرزەکان
          </div>
          <div className="text-2xl font-black text-text-main">
            {totalLoansCount}
          </div>
        </div>
      </div>
      <div className="p-5 flex items-center gap-4 bg-gradient-to-l from-amber-500/5 to-transparent relative group">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="w-12 h-12 bg-amber-500 text-black rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.4)] group-hover:scale-110 transition-transform">
          <Wallet size={24} strokeWidth={2.5} />
        </div>
        <div>
          <div className="text-amber-500 text-xs font-bold mb-0.5 flex items-center gap-1 uppercase tracking-wide">
            کۆی گشتی قەرز <ArrowUpRight size={12} />
          </div>
          <div className="text-2xl font-black text-text-main font-mono tracking-tight">
            {totalDebt.toLocaleString()}{" "}
            <span className="text-xs text-text-muted font-bold">IQD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
