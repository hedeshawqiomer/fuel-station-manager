import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updatePrices } from "../store/dataSlice";
import { AddModal, RenewModal } from "../Components/FuelModals";
import { Plus } from "lucide-react";
import {
  toLatinDigits,
  normSpaces,
  normProduct,
  normUnit,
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
  const [selectedItem, setSelectedItem] = useState(null);

  const uniqueProducts = useMemo(() => {
    const names = prices.map((p) => p.product);
    return [...new Set(names)];
  }, [prices]);

  const handleAdd = async (formData) => {
    const product = normProduct(formData.product);
    const brand = normSpaces(formData.brand);
    const unit = normUnit(formData.unit);
    const price = Number(toLatinDigits(formData.price));

    if (price < 0 || isNaN(price)) return toast.error("نرخ هەڵەیە");

    const key = makeKey(product, brand, unit);
    const exists = prices.some(
      (item) => makeKey(item.product, item.brand, item.unit) === key,
    );

    if (exists) {
      return toast.error("ئەم بەرهەمە پێشتر هەیە؛ تکایە نوێکردنەوە بەکاربهێنە");
    }

    try {
      const dbPayload = {
        fuelType: product,
        brand: brand,
        unitPriceIqd: price,
        unitCostIqd: 0,
        unit: unit,
        currentStock: 0, // Initial stock for new products
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbPayload),
      });

      if (!res.ok) throw new Error("API POST Error");
      const { product: dbProduct } = await res.json();

      // SAAS FIX: Map DB fields to Redux and include currentStock
      const newItem = {
        id: dbProduct.id,
        product: dbProduct.fuelType,
        brand: dbProduct.brand,
        unit: dbProduct.unit,
        unitPriceIQD: Number(dbProduct.unitPriceIqd),
        unitCostIQD: Number(dbProduct.unitCostIqd || 0),
        currentStock: Number(dbProduct.currentStock || 0), // 👈 CRITICAL FIX
      };

      dispatch(updatePrices([...prices, newItem]));
      setAddOpen(false);
      toast.success("بەرهەم لە کلاود زیادکرا");
    } catch {
      toast.error("کێشەیەک ڕوویدا لە کلاود");
    }
  };

  const handleUpdate = async (updatedItem) => {
    // 1. Defensively grab the ID (Modal might forget it)
    const safeId = updatedItem.id || selectedItem?.id;

    // 2. Defensively grab the new Price (Modal might call it 'price' instead of 'unitPriceIQD')
    const safePrice =
      updatedItem.price !== undefined
        ? updatedItem.price
        : updatedItem.unitPriceIQD !== undefined
          ? updatedItem.unitPriceIQD
          : selectedItem?.unitPriceIQD;

    // 3. Defensively grab the stock
    const safeStock =
      updatedItem.currentStock !== undefined
        ? updatedItem.currentStock
        : selectedItem?.currentStock;

    if (!safeId) return toast.error("کێشە لە دۆزینەوەی ئایدی بەرهەمەکە هەیە");
    if (safePrice < 0) return toast.error("نرخ نابێت کەمتر بێت لە سفر");

    try {
      const res = await fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: safeId,
          unitPriceIqd: Number(safePrice),
          currentStock: Number(safeStock),
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("API Error Response:", errorText); // This tells us the exact database error!
        throw new Error("سێرڤەر وەڵامی نەدایەوە. سەیری کۆنسۆڵ بکە.");
      }

      // Update Redux state with the new price
      const newItems = prices.map((item) =>
        item.id === safeId
          ? {
              ...item,
              unitPriceIQD: Number(safePrice),
              currentStock: Number(safeStock),
            }
          : item,
      );

      dispatch(updatePrices(newItems));
      setRenewOpen(false);
      toast.success("نرخ لە کلاود نوێکرایەوە");
    } catch (err) {
      console.error(err);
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
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "API Error");
      }

      const newItems = prices.filter((item) => item.id !== itemToDelete.id);
      dispatch(updatePrices(newItems));
      setRenewOpen(false);
      toast.success("سڕایەوە بەتەواوی لە کلاود!");
    } catch (e) {
      toast.error(e.message || "کێشەیەک ڕوویدا لە سڕینەوە!");
    }
  };

  const filteredItems = prices.filter((item) => {
    if (filter === "ALL") return true;
    return item.product === filter;
  });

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
        />
      )}
    </div>
  );
}
