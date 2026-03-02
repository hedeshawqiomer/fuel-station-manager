import React from "react";
import { Users, Phone, Trash2 } from "lucide-react";

export default function CustomerGrid({ filteredCustomers, handleDelete }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredCustomers.length === 0 ? (
        <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl bg-surface-hover">
          <Users
            size={48}
            className="mx-auto text-text-muted mb-3 opacity-50"
          />
          <p className="text-text-muted font-medium">هیچ کڕیارێک نەدۆزرایەوە</p>
        </div>
      ) : (
        filteredCustomers.map((c) => (
          <div
            key={c.id}
            className="card-base p-4 flex justify-between items-center group hover:border-primary/50 hover:-translate-y-1 transition-all shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-surface-active rounded-full flex items-center justify-center text-text-muted border border-border group-hover:border-primary group-hover:text-primary transition-colors">
                <Users size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-text-main">{c.name}</h3>
                <div className="flex items-center gap-1.5 text-text-muted text-sm mt-0.5">
                  <Phone size={12} className="text-primary" />
                  <span dir="ltr" className="font-mono">
                    {c.phone || "---"}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleDelete(c.id)}
              className="text-text-muted hover:text-red-500 hover:bg-red-500/10 p-2.5 rounded-lg transition-all"
              title="سڕینەوە"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
