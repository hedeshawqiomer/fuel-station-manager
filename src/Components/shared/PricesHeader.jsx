import React from "react";
import { Tag } from "lucide-react";

export default function PricesHeader({ filter, setFilter, uniqueProducts }) {
  return (
    <header className="flex items-center justify-between gap-3 mb-8 border-b border-border pb-4">
      <h1 className="text-base sm:text-2xl font-bold flex items-center gap-2 text-text-main whitespace-nowrap">
        <Tag className="text-primary shrink-0" /> نرخی ئەمڕۆ و بڕی بەردەست
      </h1>
      <div className="relative">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="appearance-none bg-surface-hover text-text-main font-bold text-sm py-2 px-4 pr-8 rounded-lg border border-border focus:border-primary focus:outline-none cursor-pointer transition-colors"
        >
          <option value="ALL">گشتی (ALL)</option>
          {uniqueProducts.map((prod, index) => (
            <option key={index} value={prod}>
              {prod}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-text-muted">
          <svg
            className="fill-current h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
          >
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
    </header>
  );
}
