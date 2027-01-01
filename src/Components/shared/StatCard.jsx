import React from "react";

const StatCard = ({ title, value, suffix, icon, color = "text-text-muted", valueColor = "text-text-main" }) => {
  const IconComponent = icon;
  return (
    <div className="bg-surface border border-border p-5 rounded-2xl shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <IconComponent size={60} className={color} />
      </div>
      <div className="text-text-muted text-xs font-bold uppercase tracking-wider mb-2">
        {title}
      </div>
      <div className={`text-2xl font-black ${valueColor} font-mono`}>
        {value.toLocaleString()}{" "}
        <span className="text-xs opacity-60 text-text-muted">{suffix}</span>
      </div>
    </div>
  );
};

export default StatCard;
