import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  X,
  Plus,
  RefreshCw,
  Trash2,
  Droplet,
  TrendingUp,
  Truck,
  Package,
} from "lucide-react";
import Spinner from "./ui/Spinner";

const inputClass =
  "w-full bg-surface border border-border rounded-lg p-3 text-text-main text-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-600";
const labelClass = "text-text-muted text-xs mb-1.5 block font-medium";

// Wrapper
const ModalWrapper = ({
  onClose,
  title,
  icon: Icon,
  children,
  titleColor = "text-text-main",
  isSubmitting,
}) => (
  <div
    className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-right"
    dir="rtl"
  >
    <div className="bg-surface border border-border rounded-xl w-full max-w-md shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
      <div className="flex justify-between items-center p-4 border-b border-border bg-surface rounded-t-xl">
        <h5 className={`${titleColor} font-bold flex items-center gap-2`}>
          {Icon && <Icon size={20} className="text-primary" />} {title}
        </h5>
        <button
          onClick={!isSubmitting ? onClose : undefined}
          disabled={isSubmitting}
          className="text-gray-400 hover:text-text-main disabled:opacity-50 transition-colors"
        >
          <X size={24} />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

// --- ADD MODAL ---
export function AddModal({ isOpen, onClose, onAdd }) {
  if (!isOpen) return null;
  return <AddModalForm onClose={onClose} onAdd={onAdd} />;
}

const AddModalForm = ({ onClose, onAdd }) => {
  const prices = useSelector((state) => state.data.prices);
  const existingProducts = [...new Set(prices.map((p) => p.product))];

  const [formData, setFormData] = useState({
    product: "",
    brand: "",
    price: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onAdd({
      ...formData,
      price: Number(formData.price),
    });
    setIsSubmitting(false);
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title="زیادکردنی بەرهەم"
      icon={Plus}
      isSubmitting={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>بەرهەم (Product)</label>
          <input
            list="products-list"
            value={formData.product}
            onChange={(e) =>
              setFormData({ ...formData, product: e.target.value })
            }
            placeholder="هەڵبژێرە یان بنووسە..."
            className={inputClass}
            required
            autoFocus
            disabled={isSubmitting}
          />
          <datalist id="products-list">
            {existingProducts.map((p, i) => (
              <option key={i} value={p} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>جۆر (Brand)</label>
            <input
              value={formData.brand}
              onChange={(e) =>
                setFormData({ ...formData, brand: e.target.value })
              }
              placeholder="نموونە: لاناز..."
              className={inputClass}
              required
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className={labelClass}>یەکەی فرۆشتن</label>
            <input
              value="لیتر"
              disabled
              className={`${inputClass} bg-surface-active/50 text-text-muted cursor-not-allowed border-border/50`}
            />
          </div>
        </div>

        <div className="bg-surface-active/30 p-4 rounded-xl border border-border/50 relative mt-2">
          <h6 className="absolute -top-2.5 right-4 bg-surface text-primary text-[10px] font-bold px-2 border border-border/50 rounded flex items-center gap-1">
            <TrendingUp size={10} /> نرخی فەرمی
          </h6>
          <div>
            <label className={labelClass}>نرخی فرۆشتن (IQD)</label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              placeholder="0"
              className={`${inputClass} border-emerald-500/30 focus:border-emerald-500 text-emerald-400`}
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3 mt-4 shadow-lg hover:scale-[1.02] transition-transform flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isSubmitting ? <Spinner size={18} /> : null}
          {isSubmitting ? "چاوەڕێ بکە..." : "زیادکردن"}
        </button>
      </form>
    </ModalWrapper>
  );
};


// --- RENEW MODAL ---
export function RenewModal({
  isOpen,
  onClose,
  data,
  onUpdate,
  onDelete,
}) {
  if (!isOpen || !data) return null;
  return (
    <RenewModalForm
      onClose={onClose}
      data={data}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );
}

const RenewModalForm = ({
  onClose,
  data,
  onUpdate,
  onDelete,
}) => {
  const [price, setPrice] = useState(data.unitPriceIQD || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async () => {
    setIsSubmitting(true);
    await onUpdate({
      ...data,
      unitPriceIQD: Number(price),
    });
    setIsSubmitting(false);
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    await onDelete(data);
    setIsSubmitting(false);
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title="گۆڕینی نرخی فرۆشتن"
      icon={RefreshCw}
      isSubmitting={isSubmitting}
    >
      <div className="space-y-5">
        <div className="bg-surface-active/50 border border-border rounded-xl p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Droplet size={20} />
            </div>
            <div>
              <h4 className="text-text-main font-bold text-sm">
                {data.product} - {data.brand}
              </h4>
              <span className="text-text-muted text-xs">
                یەکەی هەژمار: {data.unit}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>نرخی فرۆشتنی نوێ</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={isSubmitting}
            className={`${inputClass} text-lg font-bold text-emerald-400 border-emerald-500/30 focus:border-emerald-500 w-full`}
            autoFocus
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            onClick={handleDelete}
            disabled={isSubmitting}
            className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? <Spinner size={18} /> : <Trash2 size={18} />}
            {isSubmitting ? "چاوەڕێ بکە..." : "سڕینەوە"}
          </button>
          <button
            onClick={handleUpdate}
            disabled={isSubmitting}
            className="flex-[2] btn-primary py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isSubmitting ? <Spinner size={18} /> : <RefreshCw size={18} />}
            {isSubmitting ? "چاوەڕێ بکە..." : "نوێکردنەوە"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
};


