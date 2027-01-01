import React from "react";

const DynamicIcon = ({ icon: Icon, size, className }) => {
  if (!Icon) return null;
  return <Icon size={size} className={className} />;
};

export const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-hover border border-border group hover:border-primary/30 transition-all duration-200">
    <div className="w-10 h-10 rounded-full bg-surface-active flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0 shadow-sm">
      <DynamicIcon icon={icon} size={20} />
    </div>
    <div>
      <p className="text-xs text-text-muted font-bold mb-0.5 uppercase tracking-wide">
        {label}
      </p>
      <p className="font-medium text-sm text-text-main">
        {value || (
          <span className="text-text-muted italic text-xs">دیاری نەکراوە</span>
        )}
      </p>
    </div>
  </div>
);
