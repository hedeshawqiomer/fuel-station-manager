import React, { useState } from "react";
import { Plus, X, Save } from "lucide-react";
import Spinner from "../ui/Spinner";

export default function AddCustomerModal({ isOpen, onClose, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const ok = await onSave({ name, phone });
      if (ok !== false) {
        setName("");
        setPhone("");
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="card-base w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in-95 border border-border">
        <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
          <h3 className="text-xl font-bold flex items-center gap-2 text-text-main">
            <Plus className="text-primary" size={24} /> زیادکردنی کڕیار
          </h3>
          <button
            onClick={!isSubmitting ? onClose : undefined}
            disabled={isSubmitting}
            className="text-text-muted hover:text-text-main transition-colors disabled:opacity-50"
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
            />
          </div>
          <div className="flex gap-3 pt-4 border-t border-border mt-2">
            <button
              type="button"
              onClick={!isSubmitting ? onClose : undefined}
              disabled={isSubmitting}
              className="btn-secondary flex-1 py-3 disabled:opacity-50"
            >
              پاشگەزبوونەوە
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 py-3 flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Spinner size={18} />
                  چاوەڕێ بکە...
                </>
              ) : (
                <>
                  <Save size={18} /> زیادکردن
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
