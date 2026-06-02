import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updatePrices,
  updateSupplier,
  addPurchaseOrder,
} from "../store/dataSlice";
import { AddModal, RenewModal, RefillModal } from "../Components/FuelModals";
import { Plus } from "lucide-react";
import {
  toLatinDigits,
  normSpaces,
  normProduct,
  makeKey,
} from "../utils/helper";
import { toast } from "sonner";
import PricesHeader from "../Components/shared/PricesHeader";
import PricesGrid from "../Components/shared/PricesGrid";

export default function Prices() {
  const dispatch = useDispatch();
  const prices = useSelector((state) => state.data.prices);

  const [filter, setFilter] = useState("ALL");
  const [isAddOpen, setAddOpen] = useState(false);
  const [isRenewOpen, setRenewOpen] = useState(false);
  const [isRefillOpen, setRefillOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const uniqueProducts = useMemo(() => {
    const names = prices.map((p) => p.product);
    return [...new Set(names)];
  }, [prices]);

  const handleAdd = async (formData) => {
    const product = normProduct(formData.product);
    const brand = normSpaces(formData.brand);
    const unit = "لیتر"; // 👈 STRICTLY HARDCODED TO LITER
    const price = Number(toLatinDigits(formData.price));
    const costPrice = Number(toLatinDigits(formData.costPrice || "0"));
    const initialStock = Number(toLatinDigits(formData.initialStock || "0"));
    const supplierId = formData.supplierId;
    const paidAmount = Number(toLatinDigits(formData.paidAmount || "0"));
    const totalCost = initialStock > 0 ? initialStock * costPrice : 0;
    const minUpfront = totalCost > 0 ? Math.ceil(totalCost * 0.3) : 0;

    if (price < 0 || isNaN(price)) return toast.error("نرخ هەڵەیە");

    const key = makeKey(product, brand, unit);
    const exists = prices.some(
      (item) => makeKey(item.product, item.brand, item.unit) === key,
    );

    if (exists)
      return toast.error("ئەم بەرهەمە پێشتر هەیە؛ تکایە نوێکردنەوە بەکاربهێنە");

    if (initialStock > 0 && !supplierId) {
      return toast.error("تکایە دابینکەر هەڵبژێرە بۆ کۆگای سەرەتایی");
    }

    if (initialStock > 0 && totalCost <= 0) {
      return toast.error("تکایە نرخی کڕین و بڕی ستۆک بە دروستی بنووسە");
    }

    if (initialStock > 0 && paidAmount > totalCost) {
      return toast.error("بڕی پێدراو نابێت زیاتر بێت لە کۆی گشتی");
    }

    if (initialStock > 0 && paidAmount > 0 && paidAmount < minUpfront) {
      return toast.error("بڕی پێدراو نابێت کەمتر بێت لە %30");
    }

    try {
      const dbPayload = {
        fuelType: product,
        brand: brand,
        unitPriceIqd: price,
        unitCostIqd: costPrice,
        unit: unit,
        currentStock: 0,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbPayload),
      });

      if (!res.ok) throw new Error("API POST Error");
      const { product: dbProduct } = await res.json();

      let newItem = {
        id: dbProduct.id,
        product: dbProduct.fuelType,
        brand: dbProduct.brand,
        unit: dbProduct.unit,
        unitPriceIQD: Number(dbProduct.unitPriceIqd),
        unitCostIQD: Number(dbProduct.unitCostIqd || 0),
        currentStock: Number(dbProduct.currentStock || 0),
      };

      if (initialStock > 0) {
        const stockRes = await fetch("/api/products/stock", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: dbProduct.id,
            addedStock: initialStock,
            supplierId,
            unitCost: costPrice,
            paidAmount: paidAmount,
          }),
        });

        if (!stockRes.ok) throw new Error("API Stock Error");

        const { product: updatedProduct, purchaseOrder } =
          await stockRes.json();

        newItem = {
          ...newItem,
          currentStock: Number(updatedProduct.currentStock || 0),
          unitCostIQD: Number(updatedProduct.unitCostIqd || 0),
        };

        if (purchaseOrder) {
          dispatch(addPurchaseOrder(purchaseOrder));
        }
      }

      dispatch(updatePrices([...prices, newItem]));
      setAddOpen(false);
      toast.success("بەرهەم لە کلاود زیادکرا");
    } catch {
      toast.error("کێشەیەک ڕوویدا لە کلاود");
    }
  };

  const handleUpdate = async (updatedItem) => {
    const safeId = updatedItem.id || selectedItem?.id;
    const safePrice =
      updatedItem.price !== undefined
        ? updatedItem.price
        : updatedItem.unitPriceIQD !== undefined
          ? updatedItem.unitPriceIQD
          : selectedItem?.unitPriceIQD;
    const safeCost =
      updatedItem.costPrice !== undefined
        ? updatedItem.costPrice
        : updatedItem.unitCostIQD !== undefined
          ? updatedItem.unitCostIQD
          : selectedItem?.unitCostIQD || 0;
    const safeStock =
      updatedItem.currentStock !== undefined
        ? updatedItem.currentStock
        : selectedItem?.currentStock;

    if (!safeId) return toast.error("کێشە لە دۆزینەوەی ئایدی بەرهەمەکە هەیە");

    try {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: safeId,
          unitPriceIqd: Number(safePrice),
          unitCostIqd: Number(safeCost),
          currentStock: Number(safeStock),
        }),
      });

      if (!res.ok) throw new Error("سێرڤەر وەڵامی نەدایەوە");

      const newItems = prices.map((item) =>
        item.id === safeId
          ? {
              ...item,
              unitPriceIQD: Number(safePrice),
              unitCostIQD: Number(safeCost),
              currentStock: Number(safeStock),
            }
          : item,
      );

      dispatch(updatePrices(newItems));
      setRenewOpen(false);
      toast.success("نرخ لە کلاود نوێکرایەوە");
    } catch (err) {
      toast.error("کێشەیەک ڕوویدا لە پەیوەندی بە کلاودەوە");
    }
  };

  const handleDelete = async (itemToDelete) => {
    if (!window.confirm("دڵنیایت لە سڕینەوەی ئەم بەرهەمە لە کلاود؟")) return;
    try {
      const res = await fetch("/api/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: itemToDelete.id }),
      });
      if (!res.ok) throw new Error("API Error");
      const newItems = prices.filter((item) => item.id !== itemToDelete.id);
      dispatch(updatePrices(newItems));
      setRenewOpen(false);
      toast.success("سڕایەوە بەتەواوی لە کلاود!");
    } catch (e) {
      toast.error("ئەم بەرهەمە مامەڵەی هەیە، ناتوانیت بیسڕیتەوە!");
    }
  };

  const handleRefill = async (payload) => {
    try {
      const res = await fetch("/api/products/stock", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("API Error");
      const { product, purchaseOrder } = await res.json();

      const newItems = prices.map((item) =>
        item.id === payload.id
          ? {
              ...item,
              currentStock: Number(product.currentStock),
              unitCostIQD: Number(product.unitCostIqd), // update the cost basis live!
            }
          : item,
      );

      dispatch(updatePrices(newItems));

      // Update Accounts Payable state
      if (purchaseOrder) {
        dispatch(addPurchaseOrder(purchaseOrder));
      }

      setRefillOpen(false);
      toast.success("وەرگیرا و وەسڵ تۆمارکرا 🚚");

      // Silently refresh global data to sync supplier debts
      fetch("/api/suppliers")
        .then((r) => r.json())
        .then((d) => {
          if (d.suppliers) {
            d.suppliers.forEach((s) => dispatch(updateSupplier(s)));
          }
        });
    } catch (e) {
      toast.error("کێشەیەک ڕوویدا لە کاتی وەرگرتنی ستۆک");
    }
  };

  const filteredItems = prices.filter(
    (item) => filter === "ALL" || item.product === filter,
  );

  return (
    <div className="p-6">
      <PricesHeader
        filter={filter}
        setFilter={setFilter}
        uniqueProducts={uniqueProducts}
      />
      <PricesGrid
        filteredItems={filteredItems}
        setSelectedItem={setSelectedItem}
        setRenewOpen={setRenewOpen}
      />

      <button
        onClick={() => setAddOpen(true)}
        className="fixed left-8 bottom-8 z-50 btn-primary px-6 py-4 shadow-2xl hover:scale-110 transition-all flex items-center gap-2 rounded-full font-bold"
      >
        <Plus size={24} />
        <span className="hidden sm:inline">زیادکردن</span>
      </button>

      <AddModal
        isOpen={isAddOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
      />

      {selectedItem && (
        <RenewModal
          isOpen={isRenewOpen}
          onClose={() => setRenewOpen(false)}
          data={selectedItem}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onOpenRefill={() => {
            setRenewOpen(false);
            setRefillOpen(true);
          }}
        />
      )}

      {selectedItem && (
        <RefillModal
          isOpen={isRefillOpen}
          onClose={() => setRefillOpen(false)}
          data={selectedItem}
          onRefill={handleRefill}
        />
      )}
    </div>
  );
}
