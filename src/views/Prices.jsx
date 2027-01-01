import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updatePrices,
  updateSupplier,
  addPurchaseOrder,
} from "../store/dataSlice";
import { AddModal, RenewModal } from "../Components/FuelModals";
import { Plus, AlertTriangle } from "lucide-react";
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

    if (price < 0 || isNaN(price)) return toast.error("نرخ هەڵەیە");

    const key = makeKey(product, brand, unit);
    const exists = prices.some(
      (item) => makeKey(item.product, item.brand, item.unit) === key,
    );

    if (exists)
      return toast.error("ئەم بەرهەمە پێشتر هەیە؛ تکایە نوێکردنەوە بەکاربهێنە");

    try {
      const dbPayload = {
        fuelType: product,
        brand: brand,
        unitPriceIqd: price,
        unitCostIqd: 0,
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
        unitCostIQD: 0,
        currentStock: 0,
      };

      dispatch(updatePrices([...prices, newItem]));
      setAddOpen(false);
      toast.success(`بەرهەمی ${product} (${brand}) زیادکرا`, {
        description: `نرخی فرۆشتن: ${price.toLocaleString()} IQD`,
      });
    } catch {
      toast.error("کێشەیەک ڕوویدا لە زیادکردنی بەرهەمدا");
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
      const prodName = updatedItem.product || selectedItem?.product || "";
      const brandName = updatedItem.brand || selectedItem?.brand || "";
      const label = brandName ? `${prodName} (${brandName})` : prodName;
      toast.success(`نرخی ${label} نوێکرایەوە`, {
        description: `نرخی نوێ: ${Number(safePrice).toLocaleString()} IQD`,
      });
    } catch (err) {
      toast.error("کێشەیەک ڕوویدا لە نوێکردنەوەی نرخدا");
    }
  };

  const handleDelete = (itemToDelete) => {
    const productName = `${itemToDelete.product} (${itemToDelete.brand})`;
    toast(`دڵنیایت لە سڕینەوەی "${productName}"؟`, {
      action: {
        label: "بەڵێ، بیسڕەوە",
        onClick: async () => {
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
            toast.success(`بەرهەمی "${productName}" سڕایەوە`);
          } catch (e) {
            toast.error(`ناتوانیت "${productName}" بسڕیتەوە چونکە مامەڵەی هەیە!`);
          }
        },
      },
      cancel: { label: "نەخێر" },
      duration: 5000,
      icon: <AlertTriangle className="text-amber-500" size={20} />,
    });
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
        />
      )}
    </div>
  );
}
