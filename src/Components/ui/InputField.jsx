import React from "react";

const DynamicIcon = ({ icon: Icon, size, className }) => {
  if (!Icon) return null;
  return <Icon size={size} className={className} />;
};

export const InputField = ({ icon, label, className = "", ...props }) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="text-xs font-bold text-text-muted">{label}</label>
    <div className="relative group">
      <div className="absolute right-3 top-3.5 text-text-muted group-focus-within:text-primary transition-colors pointer-events-none">
        <DynamicIcon icon={icon} size={18} />
      </div>
      <input
        className="w-full py-3 pr-10 pl-4 bg-surface border border-border rounded-lg text-text-main focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all placeholder:text-text-muted"
        {...props}
      />
    </div>
  </div>
);
