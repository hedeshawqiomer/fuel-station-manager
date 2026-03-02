import React from "react";
import { ChevronDown } from "lucide-react";
import { inputBaseClass } from "./inputStyles";

export const CustomSelect = ({ value, onChange, options, disabled, placeholder }) => (
  <div className="relative w-full">
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`
        ${inputBaseClass} 
        appearance-none pr-10 cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
      style={{ colorScheme: "dark" }}
    >
      <option value="">{placeholder || "هەڵبژێرە..."}</option>
      {options.map((opt, i) => (
        <option key={i} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {/* Custom Arrow Icon */}
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
      <ChevronDown size={16} />
    </div>
  </div>
);
