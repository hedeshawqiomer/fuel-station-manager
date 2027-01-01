import React from "react";
import { Droplet, RefreshCw, Package } from "lucide-react";

export default function PricesGrid({
  filteredItems,
  setSelectedItem,
  setRenewOpen,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-20">
      {filteredItems.map((item, idx) => (
        <div
          key={idx}
          className="card-base relative group hover:-translate-y-1 hover:border-primary transition-all duration-300 shadow-lg flex flex-col justify-between overflow-hidden"
        >
          <div className="p-5">
            <div className="flex justify-between items-start mb-6">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold text-text-main tracking-wide">
                  {item.product}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="bg-surface-active text-text-muted text-[11px] px-2.5 py-1 rounded-md w-fit border border-border font-medium">
                    {item.brand}
                  </span>
                  <span className="bg-blue-500/10 text-blue-400 text-[11px] px-2.5 py-1 rounded-md w-fit border border-blue-500/20 font-bold flex items-center gap-1">
                    <Package size={12} /> {(item.currentStock || 0).toLocaleString()} {item.unit}
                  </span>
                </div>
              </div>
              <div className="bg-surface-active p-3 rounded-full border border-border text-primary group-hover:bg-primary group-hover:text-white transition-colors shadow-inner">
                <Droplet size={24} />
              </div>
            </div>

            <div className="mt-2">
              <p className="text-xs text-text-muted mb-1 flex items-center gap-1">
                نرخی هەر{" "}
                <span className="text-text-main font-bold">{item.unit}ێک</span>
              </p>
              <div className="text-4xl font-black text-text-main tracking-tight flex items-baseline gap-1.5 font-mono">
                {Number(item.unitPriceIQD).toLocaleString()}{" "}
                <span className="text-sm text-primary font-bold opacity-80 font-sans">
                  IQD
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setSelectedItem(item);
              setRenewOpen(true);
            }}
            className="w-full bg-surface-active hover:bg-primary hover:text-white text-text-muted hover:font-bold py-3.5 text-sm transition-all flex items-center justify-center gap-2 border-t border-border"
          >
            <RefreshCw size={16} /> نوێکردنەوە (Renew)
          </button>
        </div>
      ))}
    </div>
  );
}
