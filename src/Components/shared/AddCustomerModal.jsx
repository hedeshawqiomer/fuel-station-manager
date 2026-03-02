import React, { useState } from "react";
import { Plus, X, Save } from "lucide-react";

export default function AddCustomerModal({ isOpen, onClose, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ name, phone }, () => {
      // Callback to clear form
      setName("");
      setPhone("");
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="card-base w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in-95 border border-border">
        <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
          <h3 className="text-xl font-bold flex items-center gap-2 text-text-main">
            <Plus className="text-primary" size={24} /> زیادکردنی کڕیار
          </h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-main transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-text-muted mb-1.5 block font-bold">
              ناوی کڕیار <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 bg-surface border border-border rounded-lg text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
              placeholder="ناوی سیانی..."
            />
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1.5 block font-bold">
              ژمارەی مۆبایل <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-3 font-mono text-left bg-surface border border-border rounded-lg text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
              placeholder="0750..."
              dir="ltr"
            />
          </div>
          <div className="flex gap-3 pt-4 border-t border-border mt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 py-3"
            >
              پاشگەزبوونەوە
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 py-3 flex justify-center items-center gap-2"
            >
              <Save size={18} /> زیادکردن
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
