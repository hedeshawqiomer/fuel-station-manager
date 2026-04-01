import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addTransaction, updateTransaction } from "../store/dataSlice";
import AddSaleModal from "../Components/AddSaleModal";
import AlterLoanModal from "../Components/AlterLoanModal";
import LoanStatsCards from "../Components/shared/LoanStatsCards";
import LoanFilterBar from "../Components/shared/LoanFilterBar";
import LoanGrid from "../Components/shared/LoanGrid";
import { toast } from "sonner";

export default function Loans() {
  const dispatch = useDispatch();

  const transactions = useSelector((state) => state.data.transactions);
  const prices = useSelector((state) => state.data.prices);
  const filter = useSelector((state) => state.ui.filter);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAlterModalOpen, setIsAlterModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const hasDateFilter = startDate || endDate;

  // --- HELPER ---
  const normalize = (str) => (str ? str.toString().trim().toLowerCase() : "");

  // --- 1. OPTIMIZED FILTERING ---
  const filteredLoans = useMemo(() => {
    return transactions.filter((t) => {
      // Normalize status
      const s = normalize(t.status || t.Status);

      // Allow "not paid", "credit", "partial"
      const allowedStatus =
        s === "not paid" || s === "credit" || s === "partial";
      if (!allowedStatus) return false;

      // Customer Filter
      const matchesCustomer =
        filter === "All" || normalize(t.customer) === normalize(filter);

      // Date Range Filter
      let matchesDate = true;
      if (startDate || endDate) {
        const parts = t.date.split("/");
        const txDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);

        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          if (txDate < start) matchesDate = false;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (txDate > end) matchesDate = false;
        }
      }
      return matchesCustomer && matchesDate;
    });
  }, [transactions, filter, startDate, endDate]);

  // --- 2. OPTIMIZED MATH ---
  const { totalDebt, totalLoansCount, uniqueDebtors } = useMemo(() => {
    const debt = filteredLoans.reduce(
      (acc, curr) => acc + (Number(curr.total) - Number(curr.paid || 0)),
      0,
    );
    const uniqueCount =
      filter === "All"
        ? new Set(filteredLoans.map((l) => normalize(l.customer))).size
        : filteredLoans.length > 0
          ? 1
          : 0;

    return {
      totalDebt: debt,
      totalLoansCount: filteredLoans.length,
      uniqueDebtors: uniqueCount,
    };
  }, [filteredLoans, filter]);

  const handleSaveNewLoan = async (tx) => {
    try {
      const dbPayload = {
        customerId: tx.customerId,
        fuelProductId: tx.fuelProductId,
        quantity: tx.qty,
        paidAmount: tx.paid,
      };

      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbPayload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.message || "سێرڤەر وەڵامی نەدایەوە");
        return;
      }

      const { sale } = await res.json();
      tx.id = sale.id; // Sync the frontend Redux state with the true Cloud ID

      dispatch(addTransaction(tx));
      toast.success("قەرزەکە بەتەواوی لە کلاود پاشەکەوتکرا کۆگاش کەمکرایەوە!");
    } catch (err) {
      console.error(err);
      toast.error("کێشەیەک ڕوویدا لە تۆڕەکە (سیستەمی کلاود)");
    }
  };

  const handleUpdateLoan = async (updatedTx) => {
    try {
      const res = await fetch("/api/sales", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: updatedTx.id,
          paidAmount: updatedTx.paid,
        }),
      });

      if (!res.ok) throw new Error("API failed");
      
      dispatch(updateTransaction(updatedTx));
      toast.success("پارەدانی قەرزەکە بە سەرکەوتوویی لە کلاود نوێکرایەوە");
    } catch {
      toast.error("هەڵەیەک ڕوویدا لە کلاود");
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header & Filter */}
      <LoanFilterBar
        filter={filter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
      />

      {/* Stats Cards */}
      <LoanStatsCards
        uniqueDebtors={uniqueDebtors}
        totalLoansCount={totalLoansCount}
        totalDebt={totalDebt}
      />

      {/* Loans Grid */}
      <LoanGrid
        filteredLoans={filteredLoans}
        hasDateFilter={hasDateFilter}
        onEditClick={(selected) => {
          setSelectedLoan(selected);
          setIsAlterModalOpen(true);
        }}
      />

      {isAddModalOpen && (
        <AddSaleModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleSaveNewLoan}
          defaultStatus="Not Paid"
          defaultCustomer={filter === "All" ? "" : filter}
          prices={prices}
        />
      )}

      {isAlterModalOpen && selectedLoan && (
        <AlterLoanModal
          isOpen={isAlterModalOpen}
          onClose={() => setIsAlterModalOpen(false)}
          loan={selectedLoan}
          onUpdate={handleUpdateLoan}
        />
      )}
    </div>
  );
}
