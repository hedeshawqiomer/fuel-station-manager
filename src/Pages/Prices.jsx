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

  const saveToReduxAndDB = async (newPrices) => {
    dispatch(updatePrices(newPrices));
  };

  const handleAdd = (formData) => {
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

    const newItem = {
      product,
      productNorm: product,
      brand,
      unit,
      unitPriceIQD: price,
    };

    saveToReduxAndDB([...prices, newItem]);
    setAddOpen(false);
    toast.success("بەرهەم بە سەرکەوتوویی زیادکرا");
  };

  const handleUpdate = (updatedItem) => {
    if (updatedItem.unitPriceIQD < 0)
      return toast.error("نرخ نابێت کەمتر بێت لە سفر");

    const key = makeKey(
      updatedItem.product,
      updatedItem.brand,
      updatedItem.unit,
    );

    const newItems = prices.map((item) =>
      makeKey(item.product, item.brand, item.unit) === key ? updatedItem : item,
    );

    saveToReduxAndDB(newItems);
    setRenewOpen(false);
    toast.success("نرخ بە سەرکەوتوویی نوێکرایەوە");
  };

  const handleDelete = (itemToDelete) => {
    if (!window.confirm("دڵنیایت لە سڕینەوەی ئەم بەرهەمە؟")) return;

    const key = makeKey(
      itemToDelete.product,
      itemToDelete.brand,
      itemToDelete.unit,
    );

    const newItems = prices.filter(
      (item) => makeKey(item.product, item.brand, item.unit) !== key,
    );

    saveToReduxAndDB(newItems);
    setRenewOpen(false);
    toast.success("بەرهەم سڕایەوە");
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
        className="fixed left-8 bottom-8 z-50 btn-primary px-6 py-4 shadow-2xl hover:scale-110 hover:shadow-primary/20 transition-all flex items-center gap-2 rounded-full font-bold"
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
