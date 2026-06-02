import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Users, Plus, Search } from "lucide-react";
import SupplierGrid from "../Components/shared/SupplierGrid";
import {
  AddSupplierModal,
  PaySupplierModal,
  SupplierLedgerModal,
} from "../Components/SupplierModals";

export default function Suppliers() {
  const suppliers = useSelector((state) => state.data.suppliers || []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPayDebtOpen, setIsPayDebtOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center shrink-0">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-main">
              دابینکەرەکان (Accounts Payable)
            </h1>
            <p className="text-text-muted text-sm mt-1">
              بەڕێوەبردنی قەرزی پاڵاوگەکان و شۆفێرەکان
            </p>
          </div>
        </div>

        <div className="flex w-full sm:w-auto gap-3">
          <div className="relative flex-1 sm:w-64">
            <input
              type="text"
              placeholder="گەڕان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="py-2.5 pr-10 pl-4 w-full bg-surface border border-border rounded-lg text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
            />
            <Search
              className="absolute left-3 top-3 text-text-muted"
              size={18}
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary px-4 flex items-center gap-2"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">زیادکردن</span>
          </button>
        </div>
      </div>

      <SupplierGrid
        filteredSuppliers={filteredSuppliers}
        onPayDebt={(s) => {
          setSelectedSupplier(s);
          setIsPayDebtOpen(true);
        }}
        onViewHistory={(s) => {
          setSelectedSupplier(s);
          setIsLedgerOpen(true);
        }}
      />

      <AddSupplierModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <PaySupplierModal
        isOpen={isPayDebtOpen}
        onClose={() => setIsPayDebtOpen(false)}
        supplier={selectedSupplier}
      />

      <SupplierLedgerModal
        isOpen={isLedgerOpen}
        onClose={() => setIsLedgerOpen(false)}
        supplier={selectedSupplier}
      />
    </div>
  );
}
