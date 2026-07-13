import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Building2, Search, Plus, Wallet, Globe, ArrowLeft, PackagePlus } from "lucide-react";
import PurchaseOrderGrid from "../Components/shared/PurchaseOrderGrid";
import {
  AddPurchaseOrderModal,
  EditPurchaseOrderModal,
  DeletePurchaseOrderModal,
} from "../Components/PurchaseOrderModals";
import { AddSupplierModal, PaySupplierModal } from "../Components/SupplierModals";

export default function PurchaseOrders() {
  const suppliers = useSelector((state) => state.data.suppliers || []);
  const purchaseOrders = useSelector((state) => state.data.purchaseOrders || []);

  const [selectedSupplierId, setSelectedSupplierId] = useState(null); // null = All
  const [supplierSearch, setSupplierSearch] = useState("");

  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [isPaySupplierOpen, setIsPaySupplierOpen] = useState(false);

  const [isAddPOOpen, setIsAddPOOpen] = useState(false);
  const [isEditPOOpen, setIsEditPOOpen] = useState(false);
  const [isDeletePOOpen, setIsDeletePOOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);

  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(supplierSearch.toLowerCase()),
  );

  const selectedSupplier = selectedSupplierId
    ? suppliers.find((s) => s.id === selectedSupplierId)
    : null;

  const displayedPOs = selectedSupplierId
    ? purchaseOrders.filter((po) => po.supplierId === selectedSupplierId)
    : purchaseOrders;

  // Calculate totals for "All" view
  const globalDebt = suppliers.reduce((acc, curr) => acc + (Number(curr.balanceIqd) || 0), 0);

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden bg-background">
      {/* LEFT SIDEBAR: Supplier Roster */}
      <div className="w-full lg:w-80 border-l border-border bg-surface flex flex-col h-[40vh] lg:h-auto shrink-0">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
              <Building2 size={20} className="text-primary" />
              دابینکەرەکان
            </h2>
            <button
              onClick={() => setIsAddSupplierOpen(true)}
              className="text-primary hover:bg-primary/10 p-1.5 rounded-lg transition-colors"
              title="زیادکردنی دابینکەر"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="گەڕان بۆ دابینکەر..."
              value={supplierSearch}
              onChange={(e) => setSupplierSearch(e.target.value)}
              className="py-2.5 pr-10 pl-4 w-full bg-background border border-border rounded-lg text-text-main focus:border-primary focus:outline-none text-sm placeholder:text-text-muted"
            />
            <Search className="absolute left-3 top-2.5 text-text-muted" size={16} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {/* Global 'All' Tab */}
          <button
            onClick={() => setSelectedSupplierId(null)}
            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${
              selectedSupplierId === null
                ? "bg-primary/10 border-primary text-primary"
                : "border-transparent hover:bg-surface-hover text-text-main"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${selectedSupplierId === null ? 'bg-primary text-black' : 'bg-surface-active text-text-muted'}`}>
                <Globe size={18} />
              </div>
              <span className="font-bold text-sm">گشت کڕینەکان</span>
            </div>
            {selectedSupplierId === null && <ArrowLeft size={16} className="text-primary" />}
          </button>

          <div className="my-2 border-t border-border/50"></div>

          {/* Supplier List */}
          {filteredSuppliers.map((sup) => {
            const isSelected = selectedSupplierId === sup.id;
            const hasDebt = sup.balanceIqd > 0;
            return (
              <button
                key={sup.id}
                onClick={() => setSelectedSupplierId(sup.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${
                  isSelected
                    ? "bg-surface-active border-border text-text-main shadow-sm"
                    : "border-transparent hover:bg-surface-hover text-text-muted"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${hasDebt ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-emerald-500'}`} />
                  <div className="text-right flex flex-col">
                    <span className={`text-sm font-bold truncate max-w-[120px] ${isSelected ? 'text-text-main' : ''}`}>{sup.name}</span>
                  </div>
                </div>
                <span className={`text-xs font-mono font-bold px-2 py-1 rounded-md ${hasDebt ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                  {sup.balanceIqd.toLocaleString()} 
                </span>
              </button>
            );
          })}
          {filteredSuppliers.length === 0 && (
             <p className="text-center text-text-muted text-xs py-4">هیچ دابینکەرێک نەدۆزرایەوە</p>
          )}
        </div>
      </div>

      {/* RIGHT MAIN PANEL: Details & Ledger */}
      <div className="flex-1 flex flex-col h-full bg-background overflow-hidden relative">
        {/* Dynamic Header */}
        <div className="p-6 border-b border-border bg-surface shrink-0 z-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            
            {/* Header Identity */}
            <div>
              {selectedSupplier ? (
                <>
                  <h1 className="text-2xl font-black text-text-main tracking-tight mb-1">{selectedSupplier.name}</h1>
                  <div className="flex items-center gap-2 text-sm">
                     <span className="text-text-muted">کۆی قەرز:</span>
                     <span className={`font-mono font-bold ${selectedSupplier.balanceIqd > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                       {selectedSupplier.balanceIqd.toLocaleString()} IQD
                     </span>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-black text-text-main tracking-tight mb-1">گشت کڕینەکان</h1>
                  <div className="flex items-center gap-2 text-sm">
                     <span className="text-text-muted">کۆی قەرزی گشتی دابینکەرەکان:</span>
                     <span className={`font-mono font-bold ${globalDebt > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                       {globalDebt.toLocaleString()} IQD
                     </span>
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              {selectedSupplier && (
                <button
                  onClick={() => setIsPaySupplierOpen(true)}
                  disabled={selectedSupplier.balanceIqd <= 0}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:hover:bg-red-500 text-white font-bold rounded-lg transition-colors shadow-lg shadow-red-500/20"
                >
                  <Wallet size={18} />
                  <span>پارەدان</span>
                </button>
              )}
              
              <button
                onClick={() => setIsAddPOOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 btn-primary font-bold rounded-lg transition-colors"
              >
                <PackagePlus size={18} />
                <span>زیادکردنی کڕین</span>
              </button>
            </div>
          </div>
        </div>

        {/* Purchase Order Grid Container */}
        <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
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
           />
        </div>
      </div>

      {/* MODALS */}
      <AddSupplierModal isOpen={isAddSupplierOpen} onClose={() => setIsAddSupplierOpen(false)} />
      <PaySupplierModal isOpen={isPaySupplierOpen} onClose={() => setIsPaySupplierOpen(false)} supplier={selectedSupplier} />
      
      <AddPurchaseOrderModal isOpen={isAddPOOpen} onClose={() => setIsAddPOOpen(false)} defaultSupplierId={selectedSupplierId || ""} />
      <EditPurchaseOrderModal isOpen={isEditPOOpen} onClose={() => setIsEditPOOpen(false)} po={selectedPO} />
      <DeletePurchaseOrderModal isOpen={isDeletePOOpen} onClose={() => setIsDeletePOOpen(false)} po={selectedPO} />
    </div>
  );
}
