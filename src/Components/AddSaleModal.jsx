import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { X, Calculator, User, Plus } from "lucide-react";
import { toast } from "sonner";

// --- 1. THE FORCE FIELD (This CSS block kills the blue background) ---
const DarkModeAutofillFix = () => (
  <style>{`
    /* Target every possible autofill state */
    input:-webkit-autofill,
    input:-webkit-auntofill:hover, 
    input:-webkit-autofill:focus, 
    input:-webkit-autofill:active {
      /* Mask the blue background with your dark gray color */
      -webkit-box-shadow: 0 0 0 1000px #151515 inset !important;
      /* Force text to be white */
      -webkit-text-fill-color: white !important;
      /* Prevent background color transition */
      transition: background-color 5000s ease-in-out 0s;
      caret-color: white !important;
    }
  `}</style>
);

import { inputBaseClass } from "./ui/inputStyles";
import { CustomSelect } from "./ui/CustomSelect";
import { PaymentStatusSelector } from "./shared/PaymentStatusSelector";
// --- INNER FORM COMPONENT ---
const AddSaleForm = ({
  onClose,
  onSave,
  defaultStatus = "paid",
  defaultCustomer = "",
  prices = [],
}) => {
  const customers = useSelector((state) => state.data.customers);

  // 1. STATE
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

  // 2. CALCULATIONS
  const uniqueFuels = useMemo(() => {
    const names = prices.map((p) => p.product);
    return [...new Set(names)];
  }, [prices]);

  const availableBrands = useMemo(() => {
    if (!formData.fuel) return [];
    return [
      ...new Set(
        prices.filter((p) => p.product === formData.fuel).map((p) => p.brand),
      ),
    ];
  }, [prices, formData.fuel]);

  const availableUnits = useMemo(() => {
    if (!formData.fuel || !formData.brand) return [];
    return prices.filter(
      (p) => p.product === formData.fuel && p.brand === formData.brand,
    );
  }, [prices, formData.fuel, formData.brand]);

  // --- HANDLERS ---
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
            p.product === next.fuel &&
            p.brand === next.brand &&
            p.unit === value,
        );
        next.unitPrice = priceItem ? priceItem.unitPriceIQD : "";
      }

      if (["quantity", "unitPrice", "unit"].includes(field)) {
        const q = parseFloat(next.quantity) || 0;
        const p = parseFloat(next.unitPrice) || 0;
        next.totalPrice = Math.round(q * p);

        if (
          next.paymentStatus === "partial" &&
          Number(next.paidAmount) > next.totalPrice
        ) {
          next.paidAmount = next.totalPrice;
        }
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      console.log("Form Data on Submit:", formData);

      const selectedCustomerObj = customers.find(
        (c) => c.name === formData.customer,
      );

      if (!selectedCustomerObj) {
        console.log("Error: No customer selected");
        alert("تکایە کڕیار هەڵبژێرە");
        return toast.error("تکایە کڕیار هەڵبژێرە");
      }
      if (!formData.fuel || !formData.brand || !formData.unit) {
        console.log("Error: Missing fuel info", {
          fuel: formData.fuel,
          brand: formData.brand,
          unit: formData.unit,
        });
        alert("زانیاری سووتەمەنی تەواو نییە");
        return toast.error("زانیاری سووتەمەنی تەواو نییە");
      }
      if (Number(formData.quantity) <= 0) {
        console.log(
          "Error: Quantity is less than or equal to 0",
          formData.quantity,
        );
        // FORCE a native alert so they absolutely cannot miss it
        alert("تکایە بڕی سووتەمەنی بنووسە. بڕی سووتەمەنی لە سفر زیاتر بێت!");
        return toast.error("بڕی سووتەمەنی هەڵەیە");
      }

      let finalStatus = formData.paymentStatus;
      let finalPaid = 0;
      let finalRemain = 0;

      if (finalStatus === "partial") {
        const pay = Number(formData.paidAmount);
        if (pay >= formData.totalPrice) {
          finalStatus = "paid";
          finalPaid = formData.totalPrice;
          finalRemain = 0;
        } else if (pay <= 0) {
          return toast.error("بۆ پارەی سفر، 'پێنەدراو' هەڵبژێرە");
        } else {
          finalPaid = pay;
          finalRemain = formData.totalPrice - pay;
        }
      } else if (finalStatus === "paid") {
        finalPaid = formData.totalPrice;
        finalRemain = 0;
      } else {
        finalStatus = "Not Paid";
        finalPaid = 0;
        finalRemain = formData.totalPrice;
      }

      const priceItem = prices.find(
        (p) =>
          p.product === formData.fuel &&
          p.brand === formData.brand &&
          p.unit === formData.unit,
      );
      const buyPrice = priceItem ? priceItem.unitCostIQD || 0 : 0;
      const estimatedProfit =
        formData.totalPrice - buyPrice * Number(formData.quantity);

      const newTx = {
        id: window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now().toString(),
        customerId: selectedCustomerObj.id,
        customer: formData.customer,
        fuelProductId: priceItem ? priceItem.id : null,
        fuel: formData.fuel,
        brand: formData.brand,
        unit: formData.unit,
        qty: Number(formData.quantity),
        price: Number(formData.unitPrice),
        total: formData.totalPrice,
        paid: finalPaid,
        remain: finalRemain,
        status: finalStatus,
        date: (() => {
          const d = new Date();
          const day = String(d.getDate()).padStart(2, "0");
          const month = String(d.getMonth() + 1).padStart(2, "0");
          return `${day}/${month}/${d.getFullYear()}`;
        })(),
        time: new Date().toLocaleTimeString(),
        note: formData.note,
        unitCost: buyPrice,
        profit: estimatedProfit,
      };
      
      console.log("Saving new transaction:", newTx);
      onSave(newTx);
      onClose();
    } catch (err) {
      console.error("Submit Error:", err);
      toast.error("هەڵەیەک ڕوویدا: " + err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-right"
      dir="rtl"
    >
      <div className="bg-surface border border-border rounded-xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[95vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-border bg-surface rounded-t-xl">
          <h5 className="text-text-main font-bold flex items-center gap-2">
            <Plus size={20} className="text-primary" /> زیادکردنی فرۆشتن
          </h5>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-main p-1 hover:bg-surface-hover rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Body - AUTOCOMPLETE OFF */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-surface-hover">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
            autoComplete="off"
          >
            {/* 1. Main Info */}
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

                {/* Unit and Price Row */}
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
                      style={{ appearance: "textfield" }}
                      placeholder="0"
                      autoComplete="off"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Calculation */}
            <div className="bg-surface-active/50 border border-border rounded-xl p-5 relative pt-7">
              <h6 className="text-primary font-bold text-xs absolute -top-2.5 right-4 bg-surface-hover px-2 border border-border rounded flex items-center gap-1">
                <Calculator size={12} /> هەژمارکردن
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
                    className={inputBaseClass}
                    style={{ appearance: "textfield" }}
                    placeholder="0"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="text-text-muted text-xs mb-1.5 block font-medium">
                    کۆی گشتی (IQD)
                  </label>
                  <div
                    className="w-full bg-surface border border-border rounded-lg p-3 text-primary text-lg font-mono font-bold text-left"
                    dir="ltr"
                  >
                    {formData.totalPrice.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Payment Status */}
            <PaymentStatusSelector
              paymentStatus={formData.paymentStatus}
              paidAmount={formData.paidAmount}
              totalPrice={formData.totalPrice}
              onStatusChange={(status) => handleChange("paymentStatus", status)}
              onPaidAmountChange={(amount) => handleChange("paidAmount", amount)}
            />

            {/* Note */}
            <div className="bg-surface-active/50 border border-border rounded-xl p-3">
              <textarea
                value={formData.note}
                onChange={(e) => handleChange("note", e.target.value)}
                className={`${inputBaseClass} h-24 resize-none`}
                placeholder="تێبینی زیادە..."
                autoComplete="off"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-surface rounded-b-xl flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-surface-active hover:bg-surface-hover text-white font-bold py-3 px-6 rounded-xl border border-border"
          >
            داخستن
          </button>
          <button
            onClick={handleSubmit}
            className="flex-[2] btn-primary py-3 px-6 rounded-xl shadow-lg"
          >
            پاشەکەوتکردن
          </button>
        </div>
      </div>
    </div>
  );
};

// --- WRAPPER COMPONENT ---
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
