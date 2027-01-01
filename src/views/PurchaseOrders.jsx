import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Plus, Wallet, PackagePlus } from "lucide-react";
import { setAddSupplierOpen } from "../store/uiSlice";
import PurchaseOrderGrid from "../Components/shared/PurchaseOrderGrid";
import {
  AddPurchaseOrderModal,
  EditPurchaseOrderModal,
  DeletePurchaseOrderModal,
} from "../Components/PurchaseOrderModals";
import {
  AddSupplierModal,
  PaySupplierModal,
} from "../Components/SupplierModals";

export default function PurchaseOrders() {
  const dispatch = useDispatch();
  const suppliers = useSelector((state) => state.data.suppliers || []);
  const purchaseOrders = useSelector(
    (state) => state.data.purchaseOrders || [],
  );
  const filter = useSelector((state) => state.ui.filter);
  const isAddSupplierOpen = useSelector((state) => state.ui.isAddSupplierOpen);

  const selectedSupplierId = filter === "All" ? null : filter;

  const [isPaySupplierOpen, setIsPaySupplierOpen] = useState(false);
  const [isAddPOOpen, setIsAddPOOpen] = useState(false);
  const [isEditPOOpen, setIsEditPOOpen] = useState(false);
  const [isDeletePOOpen, setIsDeletePOOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  const [paySpecificPO, setPaySpecificPO] = useState(null);

  const selectedSupplier = selectedSupplierId
    ? suppliers.find((s) => s.id === selectedSupplierId)
    : null;

  const displayedPOs = selectedSupplierId
    ? purchaseOrders.filter((po) => po.supplierId === selectedSupplierId)
    : purchaseOrders;

  const globalDebt = suppliers.reduce(
    (acc, curr) => acc + (Number(curr.balanceIqd) || 0),
    0,
  );

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Page Header */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          {selectedSupplier ? (
            <>
              <h1 className="text-2xl font-black text-text-main tracking-tight mb-1">
                {selectedSupplier.name}
              </h1>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">کۆی قەرز:</span>
                <span
                  className={`font-mono font-bold ${
                    selectedSupplier.balanceIqd > 0
                      ? "text-red-500"
                      : "text-emerald-500"
                  }`}
                >
                  {selectedSupplier.balanceIqd.toLocaleString()} IQD
                </span>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-black text-text-main tracking-tight mb-1">
                گشت کڕینەکان
              </h1>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">
                  کۆی قەرزی گشتی دابینکەرەکان:
                </span>
                <span
                  className={`font-mono font-bold ${
                    globalDebt > 0 ? "text-red-500" : "text-emerald-500"
                  }`}
                >
                  {globalDebt.toLocaleString()} IQD
                </span>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {selectedSupplier && selectedSupplier.balanceIqd > 0 && (
            <button
              onClick={() => {
                setPaySpecificPO(null);
                setIsPaySupplierOpen(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <Wallet size={18} /> پارەدان بە دابینکەر
            </button>
          )}
          <button
            onClick={() => dispatch(setAddSupplierOpen(true))}
            className="btn-secondary px-4 py-2.5 text-sm font-bold"
          >
            <Plus size={18} /> زیادکردنی دابینکەر
          </button>
          <button
            onClick={() => setIsAddPOOpen(true)}
            className="btn-primary px-4 py-2.5 text-sm"
          >
            <PackagePlus size={18} /> زیادکردنی کڕین
          </button>
        </div>
      </div>

      {/* Purchase Orders Grid */}
      <PurchaseOrderGrid
        purchaseOrders={displayedPOs}
        onEdit={(po) => {
          setSelectedPO(po);
          setIsEditPOOpen(true);
        }}
        onDelete={(po) => {
          setSelectedPO(po);
          setIsDeletePOOpen(true);
        }}
        onPay={(po) => {
          setPaySpecificPO(po);
          setIsPaySupplierOpen(true);
        }}
      />

      {/* Modals */}
      <AddSupplierModal
        isOpen={isAddSupplierOpen}
        onClose={() => dispatch(setAddSupplierOpen(false))}
      />

      <PaySupplierModal
        isOpen={isPaySupplierOpen}
        onClose={() => {
          setIsPaySupplierOpen(false);
          setPaySpecificPO(null);
        }}
        supplier={
          paySpecificPO
            ? suppliers.find((s) => s.id === paySpecificPO.supplierId) ||
              selectedSupplier
            : selectedSupplier
        }
        specificPO={paySpecificPO}
      />

      <AddPurchaseOrderModal
        isOpen={isAddPOOpen}
        onClose={() => setIsAddPOOpen(false)}
        defaultSupplierId={selectedSupplierId || ""}
      />

      <EditPurchaseOrderModal
        isOpen={isEditPOOpen}
        onClose={() => {
          setIsEditPOOpen(false);
          setSelectedPO(null);
        }}
        po={selectedPO}
      />

      <DeletePurchaseOrderModal
        isOpen={isDeletePOOpen}
        onClose={() => {
          setIsDeletePOOpen(false);
          setSelectedPO(null);
        }}
        po={selectedPO}
      />
    </div>
  );
}
