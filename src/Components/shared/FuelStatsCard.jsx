import React from "react";
import { Droplet } from "lucide-react";

export const FuelStatsCard = ({ fuelStats }) => {
  return (
    <div className="bg-gradient-to-br from-surface-hover to-surface border border-border p-5 rounded-2xl shadow-md relative overflow-hidden group flex flex-col justify-center">
      <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Droplet size={60} className="text-cyan-500" />
      </div>
      <div className="text-text-muted text-xs font-bold uppercase tracking-wider mb-3">
        بڕی سووتەمەنی
      </div>
      <div className="grid grid-cols-2 gap-2 relative z-10 w-full">
        {Object.values(fuelStats).length > 0 ? (
          Object.values(fuelStats).map((item, i) => (
            <div
              key={i}
              className="bg-surface-active border border-border rounded-lg p-2 flex flex-col items-center justify-center text-center"
            >
              <span className="text-text-muted font-bold text-[10px]">
                {item.name}
              </span>
              <span className="text-cyan-400 font-mono font-bold text-sm">
                {item.qty.toLocaleString()}{" "}
                <span className="text-[9px] text-text-muted block">
                  {item.unit}
                </span>
              </span>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center text-text-muted font-mono text-xl font-bold py-2">
            0
          </div>
        )}
      </div>
    </div>
  );
};
