import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, PackagePlus, Edit3, AlertTriangle } from "lucide-react";
import Spinner from "./ui/Spinner";
import { toast } from "sonner";
import { toLatinDigits } from "../utils/helper";
import {
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  updatePrices,
  updateSupplier
} from "../store/dataSlice";

const inputClass =
  "w-full bg-surface border border-border rounded-lg p-3 text-text-main focus:border-primary outline-none disabled:opacity-50";

const ModalWrapper = ({ onClose, title, icon: Icon, children, isSubmitting }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in zoom-in-95" dir="rtl">
    <div className="bg-surface border border-border rounded-xl w-full max-w-lg shadow-2xl flex flex-col">
      <div className="flex justify-between items-center p-4 border-b border-border bg-surface rounded-t-xl">
        <h5 className="text-text-main font-bold flex items-center gap-2">
          {Icon && <Icon size={20} className="text-primary" />} {title}
        </h5>
        <button
          onClick={!isSubmitting ? onClose : undefined}
          disabled={isSubmitting}
          className="text-gray-400 hover:text-text-main disabled:opacity-50"
        >
          <X size={24} />
        </button>
      </div>
      <div className="p-5 overflow-y-auto max-h-[85vh]">{children}</div>
    </div>
  </div>
);

export function AddPurchaseOrderModal({ isOpen, onClose, defaultSupplierId = "" }) {
  const dispatch = useDispatch();
  const suppliers = useSelector((state) => state.data.suppliers || []);
  const products = useSelector((state) => state.data.prices || []);

  const [formData, setFormData] = useState({ supplierId: "", fuelProductId: "", quantity: "", unitCost: "", paidAmount: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({ supplierId: defaultSupplierId, fuelProductId: "", quantity: "", unitCost: "", paidAmount: "" });
    }
  }, [isOpen, defaultSupplierId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(toLatinDigits(formData.quantity));
    const cost = Number(toLatinDigits(formData.unitCost));
    const paid = Number(toLatinDigits(formData.paidAmount));

    if (qty <= 0 || cost <= 0 || paid < 0) return toast.error("تکایە ژمارەی دروست داخڵ بکە");
    if (paid > qty * cost) return toast.error("بڕی پارەی دراو ناتوانێت لە کۆی گشتی زیاتر بێت");
    if (!formData.supplierId || !formData.fuelProductId) return toast.error("تکایە بەرهەم و دابینکەر هەڵبژێرە");

    setIsSubmitting(true);
    try {
      const payload = {
        supplierId: formData.supplierId,
        fuelProductId: formData.fuelProductId,
        quantity: qty,
        unitCost: cost,
        paidAmount: paid
      };

      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "API Error");
      }
      
      const { purchaseOrder } = await res.json();

      dispatch(addPurchaseOrder(purchaseOrder));

      // Optimistically update product stock in Redux
      const prod = products.find(p => p.id === formData.fuelProductId);
      if (prod) {
        dispatch(updatePrices(products.map(p => p.id === prod.id ? { ...p, currentStock: p.currentStock + qty, unitCostIQD: cost } : p)));
      }

      // Optimistically update supplier debt in Redux
      const totalCost = qty * cost;
      const sup = suppliers.find(s => s.id === formData.supplierId);
      if (totalCost > paid && sup) {
         dispatch(updateSupplier({ id: sup.id, balanceIqd: sup.balanceIqd + (totalCost - paid) }));
      }

      const remaining = Math.max(0, totalCost - paid);
      const statusLabel = remaining === 0 ? "کاش" : paid > 0 ? "بەشێک" : "قەرز";
      toast.success(`کڕین لە ${sup?.name || "دابینکەر"} تۆمارکرا`, {
        description: `بڕ: ${qty.toLocaleString()} لیتر ${prod?.product || ""} • کۆی گشتی: ${totalCost.toLocaleString()} IQD • ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      onClose();
    } catch (err) {
      toast.error(err.message || "کێشەیەک ڕوویدا لە تۆمارکردندا");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper onClose={onClose} title="زیادکردنی کڕینی نوێ" icon={PackagePlus} isSubmitting={isSubmitting}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {(() => {
          const totalCost = Number(formData.quantity || 0) * Number(formData.unitCost || 0);
          const paid = Number(formData.paidAmount || 0);
          const remaining = Math.max(0, totalCost - paid);
          
          return (
            <>
        <div>
          <label className="text-sm text-text-muted mb-1 block">دابینکەر (پاڵاوگە / شۆفێر)</label>
          <select
            required
            value={formData.supplierId}
            onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
            className={inputClass}
            disabled={isSubmitting}
          >
            <option value="">هەڵبژێرە...</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm text-text-muted mb-1 block">جۆری سووتەمەنی</label>
          <select
            required
            value={formData.fuelProductId}
            onChange={(e) => setFormData({ ...formData, fuelProductId: e.target.value })}
            className={inputClass}
            disabled={isSubmitting}
          >
            <option value="">هەڵبژێرە...</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.product} ({p.brand})</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-text-muted mb-1 block">بڕی هاتوو (لیتر/بەرمیل)</label>
            <input required type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className={inputClass} disabled={isSubmitting} />
          </div>
          <div>
            <label className="text-sm text-text-muted mb-1 block">نرخی کڕین (بۆ هەر یەکەیەک)</label>
            <input required type="number" value={formData.unitCost} onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })} className={inputClass} disabled={isSubmitting} />
          </div>
        </div>
        <div>
          <label className="text-sm text-text-muted mb-1 block">بڕی پارەی دراو (بە دینار) - <span className="text-xs font-normal">کاش</span></label>
          <input type="number" value={formData.paidAmount} onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })} className={inputClass} placeholder="0" disabled={isSubmitting} />
        </div>
          <div className="bg-surface-active/50 border border-border p-3 rounded-lg flex justify-between items-center text-sm">
            <span className="text-text-muted">قەرزی ئەم کڕینە (IQD)</span>
            <span className="font-bold font-mono text-red-400 text-lg">{remaining.toLocaleString()}</span>
          </div>

          <button type="submit" className="w-full btn-primary py-3 rounded-lg font-bold" disabled={isSubmitting}>
            {isSubmitting ? <span className="flex items-center justify-center gap-2"><Spinner size={18} /> چاوەڕێ بکە...</span> : "تۆمارکردن"}
          </button>
            </>
          );
        })()}
      </form>
    </ModalWrapper>
  );
}

export function EditPurchaseOrderModal({ isOpen, onClose, po }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ quantity: "", unitCost: "", paidAmount: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && po) {
      setFormData({ quantity: po.quantity, unitCost: po.unitCost, paidAmount: po.paidAmount });
    }
  }, [isOpen, po]);

  if (!isOpen || !po) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(toLatinDigits(formData.quantity));
    const cost = Number(toLatinDigits(formData.unitCost));
    const paid = Number(toLatinDigits(formData.paidAmount));

    if (qty <= 0 || cost <= 0 || paid < 0) return toast.error("تکایە ژمارەی دروست داخڵ بکە");
    if (paid > qty * cost) return toast.error("بڕی پارەی دراو ناتوانێت لە کۆی گشتی زیاتر بێت");

    setIsSubmitting(true);
    try {
      const payload = { id: po.id, quantity: qty, unitCost: cost, paidAmount: paid };
      const res = await fetch("/api/purchase-orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "API Error");
      }
      
      const { purchaseOrder } = await res.json();
      dispatch(updatePurchaseOrder(purchaseOrder));

      toast.success("گۆڕانکارییەکان پاشەکەوتکران");
      onClose();
    } catch (err) {
      toast.error(err.message || "هەڵەیەک ڕوویدا");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper onClose={onClose} title="دەستکاریکردنی کڕین" icon={Edit3} isSubmitting={isSubmitting}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-surface-active p-3 rounded-lg mb-4 text-sm border border-border text-text-muted">
          تێبینی: گۆڕینی بڕی هاتوو کاریگەری ڕاستەوخۆی دەبێت لەسەر کۆگای سووتەمەنی.
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-text-muted mb-1 block">بڕی هاتوو</label>
            <input required type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className={inputClass} disabled={isSubmitting} />
          </div>
          <div>
            <label className="text-sm text-text-muted mb-1 block">نرخی کڕین</label>
            <input required type="number" value={formData.unitCost} onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })} className={inputClass} disabled={isSubmitting} />
          </div>
        </div>
        <div>
          <label className="text-sm text-text-muted mb-1 block">بڕی پارەی دراو</label>
          <input type="number" value={formData.paidAmount} onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })} className={inputClass} placeholder="0" disabled={isSubmitting} />
        </div>
        <button type="submit" className="w-full btn-primary py-3 rounded-lg font-bold" disabled={isSubmitting}>
          {isSubmitting ? <span className="flex items-center justify-center gap-2"><Spinner size={18} /> چاوەڕێ بکە...</span> : "پاشەکەوتکردن"}
        </button>
      </form>
    </ModalWrapper>
  );
}

export function DeletePurchaseOrderModal({ isOpen, onClose, po }) {
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !po) return null;

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/purchase-orders?id=${po.id}`, { method: "DELETE" });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "API Error");
      }
      dispatch(deletePurchaseOrder(po.id));
      toast.success("کڕینەکە بەسەرکەوتوویی سڕایەوە");
      onClose();
    } catch (err) {
      toast.error(err.message || "هەڵەیەک ڕوویدا لە سڕینەوەدا");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper onClose={onClose} title="دڵنیایی لە سڕینەوە" icon={AlertTriangle} isSubmitting={isSubmitting}>
      <div className="space-y-4 text-center pb-4">
        <p className="text-text-main text-lg">ئایا دڵنیایت لە سڕینەوەی ئەم کڕینە؟</p>
        <p className="text-red-400 text-sm">بە سڕینەوەی ئەمە، بڕی سووتەمەنییەکە لە کۆگا کەم دەبێتەوە و قەرزی دابینکەریش دەسڕێتەوە.</p>
        
        <div className="flex gap-3 pt-4">
          <button onClick={onClose} disabled={isSubmitting} className="flex-1 bg-surface-active hover:bg-surface-hover text-text-main py-3 rounded-lg font-bold transition-colors">
            پاشگەزبوونەوە
          </button>
          <button onClick={handleDelete} disabled={isSubmitting} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-bold transition-colors">
            {isSubmitting ? "چاوەڕێ بکە..." : "بەڵێ، بیسڕەوە"}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}
