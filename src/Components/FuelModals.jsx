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
  const suppliers = useSelector((state) => state.data.suppliers || []);
  const existingProducts = [...new Set(prices.map((p) => p.product))];

  const [formData, setFormData] = useState({
    product: "",
    brand: "",
    price: "",
    costPrice: "",
    initialStock: "",
    supplierId: "",
    paidAmount: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialStockNum = Number(formData.initialStock || 0);
  const costPriceNum = Number(formData.costPrice || 0);
  const totalCost = initialStockNum > 0 ? initialStockNum * costPriceNum : 0;
  const minUpfront = totalCost > 0 ? Math.ceil(totalCost * 0.3) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onAdd({
      ...formData,
      price: Number(formData.price),
      costPrice: Number(formData.costPrice),
      initialStock: Number(formData.initialStock),
      paidAmount: Number(formData.paidAmount),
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

        <div className="bg-surface-active/30 p-4 rounded-xl border border-border/50 grid grid-cols-2 gap-4 relative mt-2">
          <h6 className="absolute -top-2.5 right-4 bg-surface text-primary text-[10px] font-bold px-2 border border-border/50 rounded flex items-center gap-1">
            <TrendingUp size={10} /> پڕۆفایل و قازانج
          </h6>
          <div>
            <label className={labelClass}>نرخی کڕین (تێچوو)</label>
            <input
              type="number"
              value={formData.costPrice}
              onChange={(e) =>
                setFormData({ ...formData, costPrice: e.target.value })
              }
              placeholder="0"
              className={`${inputClass} border-orange-500/30 focus:border-orange-500 text-orange-400`}
              required
              disabled={isSubmitting}
            />
          </div>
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

          <div className="col-span-2 mt-2 pt-2 border-t border-border/50">
            <label className={labelClass}>
              کۆگای سەرەتایی (Physical Tank - لیتر)
            </label>
            <div className="relative">
              <Package
                size={16}
                className="absolute right-3 top-3.5 text-blue-400"
              />
              <input
                type="number"
                value={formData.initialStock}
                onChange={(e) =>
                  setFormData({ ...formData, initialStock: e.target.value })
                }
                placeholder="بڕی لیتر بنووسە..."
                className={`${inputClass} pr-10 border-blue-500/30 focus:border-blue-500 focus:ring-blue-500/20 text-blue-400 font-mono`}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {initialStockNum > 0 && (
          <div className="bg-surface-active/30 p-4 rounded-xl border border-border/50 space-y-4">
            <div>
              <label className={labelClass}>دابینکەر (Supplier)</label>
              <select
                value={formData.supplierId}
                onChange={(e) =>
                  setFormData({ ...formData, supplierId: e.target.value })
                }
                className={inputClass}
                disabled={isSubmitting}
                required
              >
                <option value="">هەڵبژێرە...</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                بڕی پێدراو (Paid Upfront - IQD)
              </label>
              <input
                type="number"
                value={formData.paidAmount}
                onChange={(e) => {
                  const val = Number(e.target.value || 0);
                  const capped = totalCost > 0 ? Math.min(val, totalCost) : val;
                  setFormData({
                    ...formData,
                    paidAmount: capped === 0 ? "" : String(capped),
                  });
                }}
                placeholder="0"
                className={`${inputClass} border-emerald-500/30 focus:border-emerald-500 text-emerald-400 font-mono`}
                disabled={isSubmitting}
              />
              <div className="mt-2 text-[11px] text-text-muted">
                کۆی گشتی تێچوو: {totalCost.toLocaleString()} IQD
              </div>
              <div className="mt-1 text-[11px] text-text-muted">
                کەمترین پێدانی پێشەکی (30%): {minUpfront.toLocaleString()} IQD
              </div>
            </div>
          </div>
        )}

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
  onOpenRefill,
}) {
  if (!isOpen || !data) return null;
  return (
    <RenewModalForm
      onClose={onClose}
      data={data}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onOpenRefill={onOpenRefill}
    />
  );
}

const RenewModalForm = ({
  onClose,
  data,
  onUpdate,
  onDelete,
  onOpenRefill,
}) => {
  const [price, setPrice] = useState(data.unitPriceIQD || "");
  const [costPrice, setCostPrice] = useState(data.unitCostIQD || 0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async () => {
    setIsSubmitting(true);
    await onUpdate({
      ...data,
      unitPriceIQD: Number(price),
      unitCostIQD: Number(costPrice),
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
      title="نوێکردنەوەی نرخ"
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
          <button
            onClick={onOpenRefill}
            disabled={isSubmitting}
            className="bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/30 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Truck size={14} /> پڕکردنەوە
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>نرخی کڕینی نوێ (تێچوو)</label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              disabled={isSubmitting}
              className={`${inputClass} text-lg font-bold text-orange-400 border-orange-500/30 focus:border-orange-500`}
            />
          </div>
          <div>
            <label className={labelClass}>نرخی فرۆشتنی نوێ</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={isSubmitting}
              className={`${inputClass} text-lg font-bold text-emerald-400 border-emerald-500/30 focus:border-emerald-500`}
              autoFocus
            />
          </div>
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

// --- PURE LITER REFILL TANK MODAL ---
export function RefillModal({ isOpen, onClose, data, onRefill }) {
  if (!isOpen || !data) return null;
  return <RefillModalForm onClose={onClose} data={data} onRefill={onRefill} />;
}

const RefillModalForm = ({ onClose, data, onRefill }) => {
  const suppliers = useSelector((state) => state.data.suppliers || []);

  const [amount, setAmount] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [unitCost, setUnitCost] = useState(data.unitCostIQD || "");
  const [paidAmount, setPaidAmount] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalCost = Number(amount) * Number(unitCost);
  const remainingDebt = totalCost - Number(paidAmount);

  const handleRefill = async () => {
    const numAmount = Number(amount);
    if (!supplierId) {
      alert("کۆمپانیا هەڵبژێرە"); // Select supplier
      return;
    }

    if (numAmount > 0) {
      setIsSubmitting(true);
      await onRefill({
        id: data.id,
        addedStock: numAmount,
        supplierId,
        unitCost: Number(unitCost),
        paidAmount: Number(paidAmount),
      });
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title="زیادکردنی ستۆک (Purchase Order)"
      icon={Truck}
      titleColor="text-blue-400"
      isSubmitting={isSubmitting}
    >
      <div className="space-y-4 text-sm">
        <div className="bg-surface-active/50 border border-border rounded-xl p-4 flex justify-between items-center">
          <div>
            <h4 className="text-text-main font-bold">
              {data.product} - {data.brand}
            </h4>
            <span className="text-text-muted text-xs">کۆگای ئێستا:</span>
          </div>
          <div className="bg-surface px-3 py-1.5 rounded border border-border flex items-center gap-2">
            <Package size={14} className="text-primary" />
            <span className="text-text-main font-mono font-bold">
              {data.currentStock?.toLocaleString() || 0} لیتر
            </span>
          </div>
        </div>

        <div>
          <label className={labelClass}>کۆمپانیا / دابینکەر (Supplier)</label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className={inputClass}
            disabled={isSubmitting}
            required
          >
            <option value="">هەڵبژێرە...</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>بڕی لیتر (Liters)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="بڕ..."
              className={`${inputClass} font-bold text-blue-400 border-blue-500/30 focus:border-blue-500`}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label className={labelClass}>نرخی کڕین (Cost/L)</label>
            <input
              type="number"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              placeholder="تێچوو..."
              className={`${inputClass} font-bold text-orange-400 border-orange-500/30 focus:border-orange-500`}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="bg-surface-active p-3 rounded-xl border border-border mt-2">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-text-muted">کۆی گشتی تێچوو:</span>
            <span className="text-text-main font-bold">
              {totalCost.toLocaleString()} IQD
            </span>
          </div>
          <div>
            <label className={labelClass}>بڕی پێدراو (Paid Upfront)</label>
            <input
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder="0 IQD"
              className={`${inputClass} border-emerald-500/30 focus:border-emerald-500 text-emerald-400`}
              disabled={isSubmitting}
            />
          </div>
          {remainingDebt > 0 && paidAmount !== "" && (
            <div className="mt-2 text-xs text-red-400 text-center font-bold">
              دەچێتە سەر قەرز: {remainingDebt.toLocaleString()} IQD
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-border/50">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 bg-surface-active hover:bg-surface-hover text-text-main py-3 rounded-xl font-bold border border-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            پاشگەزبوونەوە
          </button>
          <button
            onClick={handleRefill}
            disabled={isSubmitting || !amount || !supplierId}
            className="flex-[2] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-text-main py-3 rounded-xl shadow-lg font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
          >
            {isSubmitting ? <Spinner size={18} /> : <Truck size={18} />}
            {isSubmitting ? "چاوەڕێ بکە..." : "وەرگرتنی ستۆک (PO)"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
};
