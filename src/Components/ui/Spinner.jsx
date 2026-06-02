import React from "react";
import { Loader2 } from "lucide-react";

export default function Spinner({ size = 18, className = "" }) {
  const classes = ["animate-spin", "text-current", className]
    .filter(Boolean)
    .join(" ");

  return <Loader2 size={size} className={classes} />;
}
