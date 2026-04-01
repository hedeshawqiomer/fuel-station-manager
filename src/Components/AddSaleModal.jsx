import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { X, Calculator, User, Plus, AlertCircle, Package } from "lucide-react";
import { toast } from "sonner";

const DarkModeAutofillFix = () => (
  <style>{`
    input:-webkit-autofill,
    input:-webkit-auntofill:hover, 
    input:-webkit-autofill:focus, 
    input:-webkit-autofill:active {
      -webkit-box-shadow: 0 0 0 1000px #151515 inset !important;
      -webkit-text-fill-color: white !important;
      transition: background-color 5000s ease-in-out 0s;
      caret-color: white !important;
    }
  `}</style>
);

import { inputBaseClass } from "./ui/inputStyles";
import { CustomSelect } from "./ui/CustomSelect";
import { PaymentStatusSelector } from "./shared/PaymentStatusSelector";

const AddSaleForm = ({
  onClose,
  onSave,
  defaultStatus = "paid",
  defaultCustomer = "",
  prices = [],
}) => {
  const customers = useSelector((state) => state.data.customers);

  const [formData, setFormData] = useState({
    customer: defaultCustomer,
    fuel: "",
    brand: "",
    unit: "",
    unitPrice: "",
    quantity: "",
    totalPrice: 0,
    paymentStatus: defaultStatus,
    paidAmount: "",
    note: "",
  });

  const uniqueFuels = useMemo(() => {
    const names = prices.map((p) => p.product || p.fuelType);
    return [...new Set(names)].filter(Boolean);
  }, [prices]);

  const availableBrands = useMemo(() => {
    if (!formData.fuel) return [];
    return [
      ...new Set(
        prices
          .filter((p) => (p.product || p.fuelType) === formData.fuel)
          .map((p) => p.brand),
      ),
    ];
  }, [prices, formData.fuel]);

  const availableUnits = useMemo(() => {
    if (!formData.fuel || !formData.brand) return [];
    return prices.filter(
      (p) =>
        (p.product || p.fuelType) === formData.fuel &&
        p.brand === formData.brand,
    );
  }, [prices, formData.fuel, formData.brand]);

  // --- SAAS FIX: REAL-TIME STOCK CALCULATOR ---
  const {
    currentPriceItem,
    availableStockLiters,
    remainingStock,
    isOverselling,
  } = useMemo(() => {
    const item = prices.find(
      (p) =>
        (p.product || p.fuelType) === formData.fuel &&
        p.brand === formData.brand &&
        p.unit === formData.unit,
    );

    const stock = item ? Number(item.currentStock || 0) : 0;
    const isBarrel = /بەرمیل|barrel/i.test(formData.unit);
    const requestedLiters =
      Number(formData.quantity || 0) * (isBarrel ? 160 : 1);

    return {
      currentPriceItem: item,
      availableStockLiters: stock,
      remainingStock: stock - requestedLiters,
      isOverselling: requestedLiters > stock,
    };
  }, [prices, formData.fuel, formData.brand, formData.unit, formData.quantity]);

  const handleChange = (field, value) => {
    if (
      ["quantity", "unitPrice", "paidAmount"].includes(field) &&
      Number(value) < 0
    )
      return;

    setFormData((prev) => {
      let next = { ...prev };

      if (field === "paidAmount") {
        const val = Number(value);
        if (val > prev.totalPrice) {
          toast.warning("بڕی پارە ناتوانێت زیاتر بێت لە کۆی گشتی");
          next.paidAmount = prev.totalPrice;
        } else {
          next.paidAmount = value;
        }
      } else {
        next[field] = value;
      }

      if (field === "fuel") {
        next.brand = "";
        next.unit = "";
        next.unitPrice = "";
      } else if (field === "brand") {
        next.unit = "";
        next.unitPrice = "";
      }

      if (field === "unit") {
        const priceItem = prices.find(
          (p) =>
            (p.product || p.fuelType) === next.fuel &&
            p.brand === next.brand &&
            p.unit === value,
        );
        next.unitPrice = priceItem
          ? priceItem.unitPriceIQD || priceItem.unitPrice
          : "";
      }

      if (["quantity", "unitPrice", "unit"].includes(field)) {
        const q = parseFloat(next.quantity) || 0;
        const p = parseFloat(next.unitPrice) || 0;
        const calculatedTotal = Math.round(q * p);

        next.totalPrice = calculatedTotal;

        // AUTO-CALCULATION: Default paidAmount to total for full payments
        if (
          next.paymentStatus === "paid" ||
          next.paymentStatus === "full_paid"
        ) {
          next.paidAmount = calculatedTotal;
        }
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      if (!formData.customer) return toast.error("تکایە کڕیار هەڵبژێرە");
      if (!formData.fuel || !formData.brand || !formData.unit)
        return toast.error("زانیاری سووتەمەنی تەواو نییە");
      if (Number(formData.quantity) <= 0)
        return toast.error("بڕی سووتەمەنی هەڵەیە");

      if (isOverselling) {
        return toast.error(
          "ناتوانیت داواکارییەکە جێبەجێ بکەیت. بڕی داواکراو زۆرترە لە کۆگا!",
        );
      }

      const selectedCustomerObj = customers.find(
        (c) => c.name === formData.customer,
      );

      let finalStatus = formData.paymentStatus;
      let finalPaid = 0;

      if (finalStatus === "partial") {
        const pay = Number(formData.paidAmount);
        if (pay >= formData.totalPrice) {
          finalStatus = "full_paid";
          finalPaid = formData.totalPrice;
        } else {
          finalPaid = pay;
        }
      } else if (finalStatus === "paid" || finalStatus === "full_paid") {
        finalStatus = "full_paid";
        finalPaid = formData.totalPrice;
      } else {
        finalStatus = "not_paid";
        finalPaid = 0;
      }

      const newTx = {
        customerId: selectedCustomerObj.id,
        customer: formData.customer,
        fuelProductId: currentPriceItem ? currentPriceItem.id : null,
        fuel: formData.fuel,
        brand: formData.brand,
        unit: formData.unit,
        qty: Number(formData.quantity),
        price: Number(formData.unitPrice),
        total: formData.totalPrice,
        paid: finalPaid,
        status: finalStatus,
        note: formData.note,
      };

      onSave(newTx);
      onClose();
    } catch (err) {
      toast.error("هەڵەیەک ڕوویدا: " + err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-right"
      dir="rtl"
    >
      <div className="bg-surface border border-border rounded-xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh]">
        <div className="flex justify-between items-center p-4 border-b border-border bg-surface rounded-t-xl">
          <h5 className="text-text-main font-bold flex items-center gap-2">
            <Plus size={20} className="text-primary" /> زیادکردنی فرۆشتن
          </h5>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-main p-1 hover:bg-surface-hover rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-surface-hover">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
            autoComplete="off"
          >
            {/* 1. Main Info Section */}
            <div className="bg-surface-active/50 border border-border rounded-xl p-5 relative pt-7">
              <h6 className="text-primary font-bold text-xs absolute -top-2.5 right-4 bg-surface-hover px-2 border border-border rounded flex items-center gap-1">
                <User size={12} /> زانیاری سەرەکی
              </h6>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    کڕیار
                  </label>
                  <CustomSelect
                    value={formData.customer}
                    onChange={(e) => handleChange("customer", e.target.value)}
                    disabled={!!defaultCustomer}
                    placeholder="کڕیارێک هەڵبژێرە..."
                    options={customers.map((c) => ({
                      value: c.name,
                      label: c.name,
                    }))}
                  />
                </div>

                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    پیتڕۆڵ
                  </label>
                  <CustomSelect
                    value={formData.fuel}
                    onChange={(e) => handleChange("fuel", e.target.value)}
                    placeholder="هەڵبژێرە..."
                    options={uniqueFuels.map((f) => ({ value: f, label: f }))}
                  />
                </div>

                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    جۆر (Brand)
                  </label>
                  <CustomSelect
                    value={formData.brand}
                    onChange={(e) => handleChange("brand", e.target.value)}
                    disabled={!formData.fuel}
                    placeholder={formData.fuel ? "جۆرێک هەڵبژێرە..." : "..."}
                    options={availableBrands.map((b) => ({
                      value: b,
                      label: b,
                    }))}
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-text-muted text-xs mb-1.5 block font-medium">
                      یەکە
                    </label>
                    <CustomSelect
                      value={formData.unit}
                      onChange={(e) => handleChange("unit", e.target.value)}
                      disabled={!formData.brand}
                      placeholder="—"
                      options={availableUnits.map((u) => ({
                        value: u.unit,
                        label: u.unit,
                      }))}
                    />
                  </div>
                  <div>
                    <label className="text-text-muted text-xs mb-1.5 block font-medium">
                      نرخ (IQD)
                    </label>
                    <input
                      type="number"
                      value={formData.unitPrice}
                      onChange={(e) =>
                        handleChange("unitPrice", e.target.value)
                      }
                      className={inputBaseClass}
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Inventory & Calculation Section */}
            <div className="bg-surface-active/50 border border-border rounded-xl p-5 relative pt-7">
              <h6 className="text-primary font-bold text-xs absolute -top-2.5 right-4 bg-surface-hover px-2 border border-border rounded flex items-center gap-1">
                <Calculator size={12} /> هەژمارکردن و کۆگا
              </h6>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    بڕ (Quantity)
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleChange("quantity", e.target.value)}
                    className={`${inputBaseClass} ${isOverselling ? "border-red-500 focus:border-red-500 ring-red-500/20" : ""}`}
                    placeholder="0"
                  />

                  {/* AUTO-STOCK CALCULATOR DISPLAY */}
                  {currentPriceItem && formData.quantity && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2 text-[11px] text-text-muted font-medium bg-surface p-2 rounded border border-border/50">
                        <Package size={14} className="text-primary" />
                        <span>بەردەست لە کۆگا:</span>
                        <span className="font-mono text-text-main">
                          {availableStockLiters.toLocaleString()} لیتر
                        </span>
                      </div>

                      {!isOverselling && (
                        <div className="flex items-center gap-2 text-[11px] text-emerald-500 bg-emerald-500/5 p-2 rounded border border-emerald-500/20 animate-in fade-in slide-in-from-right-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>دوای فرۆشتن دەمێنێتەوە:</span>
                          <span className="font-mono font-bold">
                            {remainingStock.toLocaleString()} لیتر
                          </span>
                        </div>
                      )}

                      {isOverselling && (
                        <div className="flex items-center gap-2 text-[11px] text-red-500 bg-red-500/5 p-2 rounded border border-red-500/20 animate-in shake duration-300">
                          <AlertCircle size={14} />
                          <span>بڕی داواکراو زۆرترە لە کۆگا!</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    کۆی گشتی (IQD)
                  </label>
                  <div
                    className="w-full bg-surface border border-border rounded-lg p-3 text-primary text-xl font-mono font-bold text-left shadow-inner"
                    dir="ltr"
                  >
                    {formData.totalPrice.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <PaymentStatusSelector
              paymentStatus={formData.paymentStatus}
              paidAmount={formData.paidAmount}
              totalPrice={formData.totalPrice}
              onStatusChange={(status) => handleChange("paymentStatus", status)}
              onPaidAmountChange={(amount) =>
                handleChange("paidAmount", amount)
              }
            />

            <div className="bg-surface-active/50 border border-border rounded-xl p-3">
              <textarea
                value={formData.note}
                onChange={(e) => handleChange("note", e.target.value)}
                className={`${inputBaseClass} h-24 resize-none`}
                placeholder="تێبینی زیادە..."
              />
            </div>
          </form>
        </div>

        <div className="p-4 border-t border-border bg-surface rounded-b-xl flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-surface-active hover:bg-surface-hover text-white font-bold py-3 px-6 rounded-xl border border-border"
          >
            داخستن
          </button>
          <button
            onClick={handleSubmit}
            disabled={isOverselling}
            className={`flex-[2] py-3 px-6 rounded-xl shadow-lg font-bold transition-all ${isOverselling ? "bg-gray-600 text-gray-400 cursor-not-allowed opacity-50" : "btn-primary active:scale-95"}`}
          >
            پاشەکەوتکردن
          </button>
        </div>
      </div>
    </div>
  );
};

const AddSaleModal = (props) => {
  if (!props.isOpen) return null;
  return (
    <>
      <DarkModeAutofillFix />
      <AddSaleForm {...props} />
    </>
  );
};

export default AddSaleModal;
