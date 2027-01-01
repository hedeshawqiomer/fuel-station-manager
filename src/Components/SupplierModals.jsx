import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, Plus, Wallet, Search, History } from "lucide-react";
import Spinner from "./ui/Spinner";
import { toast } from "sonner";
import { toLatinDigits } from "../utils/helper";
import {
  addSupplier,
  updateSupplier,
  addSupplierPayment,
  updatePurchaseOrder,
} from "../store/dataSlice";

const inputClass =
  "w-full bg-surface border border-border rounded-lg p-3 text-text-main focus:border-primary outline-none";

const ModalWrapper = ({
  onClose,
  title,
  icon: Icon,
  children,
  isSubmitting,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in zoom-in-95"
    dir="rtl"
  >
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

export function AddSupplierModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("API Error");
      const { supplier } = await res.json();

      dispatch(addSupplier(supplier));
      toast.success("کۆمپانیای نوێ زیادکرا");
      onClose();
    } catch {
      toast.error("کێشەیەک ڕوویدا لە زیادکردنیدا");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title="زیادکردنی کۆمپانیا/دابینکەر"
      icon={Plus}
      isSubmitting={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-text-muted mb-1 block">
            ناوی کۆمپانیا
          </label>
          <input
            autoFocus
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={inputClass}
            placeholder="نموونە: پاڵاوگەی لاناز..."
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label className="text-sm text-text-muted mb-1 block">مۆبایل</label>
          <input
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            className={inputClass}
            placeholder="0750..."
            disabled={isSubmitting}
          />
        </div>
        <button
          type="submit"
          className="w-full btn-primary py-3 rounded-lg font-bold"
          disabled={isSubmitting || !formData.name}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner size={18} /> چاوەڕێ بکە...
            </span>
          ) : (
            "پاشەکەوتکردن"
          )}
        </button>
      </form>
    </ModalWrapper>
  );
}

export function PaySupplierModal({
  isOpen,
  onClose,
  supplier,
  specificPO = null,
}) {
  const dispatch = useDispatch();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !supplier) return null;
  const maxAmount = specificPO
    ? Number(specificPO.totalCost) - Number(specificPO.paidAmount)
    : supplier.balanceIqd;
  const cleanAmountTyped = Number(toLatinDigits(amount)) || 0;
  const dynamicRemaining = Math.max(0, Number(maxAmount) - cleanAmountTyped);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanAmount = Number(toLatinDigits(amount));
    if (cleanAmount <= 0) return toast.error("بڕی پارەکە نادروستە");
    if (cleanAmount > maxAmount)
      return toast.error("بڕی پارە ناتوانێت لە قەرزەکە زیاتر بێت");

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/supplier-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId: supplier.id,
          amount: cleanAmount,
          note,
          purchaseOrderId: specificPO ? specificPO.id : undefined,
        }),
      });

      if (!res.ok) throw new Error("API Error");
      const { payment, updatedSupplier, updatedPurchaseOrders } =
        await res.json();

      dispatch(addSupplierPayment(payment));
      dispatch(updateSupplier(updatedSupplier));

      if (updatedPurchaseOrders) {
        updatedPurchaseOrders.forEach((po) =>
          dispatch(updatePurchaseOrder(po)),
        );
      }

      const remaining = Math.max(0, Number(maxAmount) - cleanAmount);
      const statusLabel = remaining === 0 ? "تەواو درا" : "بەشێک ماوە";
      toast.success(`پارەدان بە ${supplier.name}`, {
        description: `بڕی پێدراو: ${cleanAmount.toLocaleString()} IQD • قەرزی ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      onClose();
    } catch {
      toast.error("کێشەیەک لە پێدانی پارەدا هەیە.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onClose}
      title={`پارەدان بە ${supplier.name}`}
      icon={Wallet}
      isSubmitting={isSubmitting}
    >
      <div className="bg-surface-active/50 border border-border p-4 rounded-xl mb-4 text-center">
        <span className="text-text-muted text-sm block">
          {specificPO
            ? "بڕی قەرز بۆ ئەم کڕینە پاش پارەدان"
            : "کۆی قەرزی دابینکەر پاش پارەدان"}
        </span>
        <span className="text-red-400 font-bold text-2xl font-mono">
          {dynamicRemaining.toLocaleString()} IQD
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-text-muted mb-1 block">
            بڕی پارەی پێدراو (IQD)
          </label>
          <input
            autoFocus
            required
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`${inputClass} text-xl font-bold font-mono text-emerald-400 border-emerald-500/30 focus:border-emerald-500`}
            placeholder="0"
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label className="text-sm text-text-muted mb-1 block">تێبینی</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputClass}
            placeholder="نموونە: حەواڵەی بانکی، کاشی دەست..."
            disabled={isSubmitting}
          />
        </div>
        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-text-main font-bold py-3 rounded-lg transition-colors"
          disabled={isSubmitting || !amount}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner size={18} /> چاوەڕێ بکە...
            </span>
          ) : (
            "ئەنجامدانۆی پارەدان (FIFO)"
          )}
        </button>
      </form>
    </ModalWrapper>
  );
}

export function SupplierLedgerModal({ isOpen, onClose, supplier }) {
  const purchaseOrders = useSelector((state) => state.data.purchaseOrders);
  const supplierPayments = useSelector((state) => state.data.supplierPayments);

  const mergedLedger = useMemo(() => {
    if (!supplier) return [];

    const myPOs = purchaseOrders
      .filter((po) => po.supplierId === supplier.id)
      .map((po) => ({
        id: po.id,
        type: "PurchaseOrder",
        timestamp: po.dateUnix ? parseInt(po.dateUnix) : 0,
        amount: Number(po.totalCost),
        paidAmount: Number(po.paidAmount),
        note: `وەرگرتنی ${po.quantity} ${po.fuelProduct?.unit || ""} ${po.fuelProduct?.fuelType || ""}`,
        status: po.paymentStatus,
        cost: po.totalCost,
      }));

    const myPayments = supplierPayments
      .filter((sp) => sp.supplierId === supplier.id)
      .map((sp) => ({
        id: sp.id,
        type: "SupplierPayment",
        timestamp: sp.dateUnix ? parseInt(sp.dateUnix) : 0,
        amount: Number(sp.amount),
        note: sp.note,
      }));

    return [...myPOs, ...myPayments].sort((a, b) => b.timestamp - a.timestamp);
  }, [supplier, purchaseOrders, supplierPayments]);

  if (!isOpen || !supplier) return null;

  return (
    <ModalWrapper
      onClose={onClose}
      title={`مێژووی ${supplier.name}`}
      icon={History}
    >
      <div className="bg-surface-active/50 border border-border p-4 rounded-xl mb-4 text-center">
        <span className="text-text-muted text-sm block">
          کۆی قەرز لەسەرمان تا ئێستا
        </span>
        <span className="text-text-main font-bold text-2xl font-mono">
          {supplier.balanceIqd.toLocaleString()} IQD
        </span>
      </div>

      <div className="space-y-3">
        {mergedLedger.length === 0 ? (
          <div className="text-center text-text-muted py-6">
            هیچ مێژوویەک بوونی نییە.
          </div>
        ) : (
          mergedLedger.map((item) => (
            <div
              key={item.id}
              className="bg-surface-active p-4 rounded-xl border border-border flex justify-between items-center"
            >
              <div>
                <span
                  className={`text-xs px-2 py-1 rounded inline-block mb-2 font-bold ${
                    item.type === "PurchaseOrder"
                      ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                      : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  }`}
                >
                  {item.type === "PurchaseOrder"
                    ? "وەرگرتنی سووتەمەنی (+ قەرز)"
                    : "پارەدان (- قەرز)"}
                </span>

                <h6 className="text-text-main text-sm font-bold">
                  {item.note}
                </h6>

                {item.type === "PurchaseOrder" && (
                  <div className="flex gap-2 text-xs mt-2">
                    <span className="text-blue-400 bg-blue-500/10 px-1 rounded">
                      کۆی نرخی: {item.cost.toLocaleString()}
                    </span>
                    {item.status === "full_paid" && (
                      <span className="text-emerald-400 bg-emerald-500/10 px-1 rounded">
                        پارەی تەواو دراوە
                      </span>
                    )}
                    {item.status === "partial" && (
                      <span className="text-amber-400 bg-amber-500/10 px-1 rounded">
                        بەشێکی دراوە: {item.paidAmount?.toLocaleString()}
                      </span>
                    )}
                    {item.status === "not_paid" && (
                      <span className="text-red-400 bg-red-500/10 px-1 rounded">
                        قەرزدارین
                      </span>
                    )}
                  </div>
                )}
                <div className="text-text-muted text-[10px] mt-2">
                  {new Date(item.timestamp).toLocaleString("en-GB")}
                </div>
              </div>

              <div
                className={`font-mono text-lg font-bold flex shrink-0
                ${item.type === "PurchaseOrder" && item.status !== "full_paid" ? "text-red-400" : ""}
                ${item.type === "SupplierPayment" ? "text-emerald-400" : ""}
              `}
              >
                {item.type === "PurchaseOrder"
                  ? `${(item.cost - item.paidAmount).toLocaleString()}`
                  : `${Number(item.amount).toLocaleString()}`}
              </div>
            </div>
          ))
        )}
      </div>
    </ModalWrapper>
  );
}
