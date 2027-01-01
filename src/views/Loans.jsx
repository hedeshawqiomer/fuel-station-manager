import React, { useState, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addTransaction,
  updateTransaction,
  addRepayment,
} from "../store/dataSlice";
import AddSaleModal from "../Components/AddSaleModal";
import AlterLoanModal from "../Components/AlterLoanModal";
import LoanStatsCards from "../Components/shared/LoanStatsCards";
import LoanFilterBar from "../Components/shared/LoanFilterBar";
import LoanGrid from "../Components/shared/LoanGrid";
import { toast } from "sonner";
import { normalizePaymentStatus } from "../utils/helper";

export default function Loans() {
  const dispatch = useDispatch();

  const transactions = useSelector((state) => state.data.transactions);
  const prices = useSelector((state) => state.data.prices);
  const filter = useSelector((state) => state.ui.filter);
  const customers = useSelector((state) => state.data.customers || []);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAlterModalOpen, setIsAlterModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const hasDateFilter = startDate || endDate;

  const normalize = (str) => (str ? str.toString().trim().toLowerCase() : "");

  // --- 1. SAFE FILTERING ---
  const filteredLoans = useMemo(() => {
    return transactions.filter((t) => {
      const numPaid = Number(t.paidAmount || t.paid || 0);
      const numTotal = Number(t.totalAmount || t.total || 0);
      const safeStatus = normalizePaymentStatus(
        t.paymentStatus || t.status,
        numPaid,
        numTotal,
      );

      if (safeStatus === "full_paid") return false;

      const matchesCustomer =
        filter === "All" || normalize(t.customer) === normalize(filter);

      let matchesDate = true;
      if (startDate || endDate) {
        let txTime = t.dateUnix ? Number(t.dateUnix) : null;

        if (!txTime && t.date) {
          const parts = t.date.split("/");
          txTime = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).getTime();
        }

        if (txTime) {
          if (startDate) {
            const start = new Date(startDate).setHours(0, 0, 0, 0);
            if (txTime < start) matchesDate = false;
          }
          if (endDate) {
            const end = new Date(endDate).setHours(23, 59, 59, 999);
            if (txTime > end) matchesDate = false;
          }
        }
      }
      return matchesCustomer && matchesDate;
    });
  }, [transactions, filter, startDate, endDate]);

  // --- 2. GLOBAL DEBT CALCULATION ---
  const { totalDebt, totalLoansCount, uniqueDebtors } = useMemo(() => {
    let relevantTransactions = transactions;

    if (filter !== "All") {
      relevantTransactions = transactions.filter(
        (t) => normalize(t.customer) === normalize(filter),
      );
    }

    const trueGlobalDebt = relevantTransactions.reduce((acc, curr) => {
      const total = Number(curr.totalAmount || curr.total || 0);
      const paid = Number(curr.paidAmount || curr.paid || 0);
      return acc + (total - paid);
    }, 0);

    const uniqueCount = new Set(filteredLoans.map((l) => normalize(l.customer)))
      .size;

    return {
      totalDebt: trueGlobalDebt,
      totalLoansCount: filteredLoans.length,
      uniqueDebtors: uniqueCount,
    };
  }, [transactions, filteredLoans, filter]);

  const handleSaveNewLoan = async (tx) => {
    try {
      const dbPayload = {
        customerId: tx.customerId,
        fuelProductId: tx.fuelProductId,
        quantity: tx.qty,
        unit: tx.unit,
        unitPrice: tx.price,
        paidAmount: tx.paid,
        note: tx.note,
      };

      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dbPayload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.message || "سێرڤەر وەڵامی نەدایەوە");
        return false;
      }

      const { sale } = await res.json();
      tx.id = sale.id;

      dispatch(addTransaction(tx));
      const remaining = Math.max(0, Number(tx.total || 0) - Number(tx.paid || 0));
      const statusLabel =
        remaining === 0 ? "کاش" : Number(tx.paid || 0) > 0 ? "بەشێک" : "قەرز";
      toast.success(`قەرزی نوێ بۆ ${tx.customer} تۆمارکرا`, {
        description: `بڕ: ${tx.qty} ${tx.unit} ${tx.fuel} • کۆی گشتی: ${Number(tx.total).toLocaleString()} IQD • ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      return true;
    } catch (err) {
      console.error(err);
      toast.error("کێشەیەک لە پەیوەندی بە سێرڤەرەوە ڕوویدا");
      return false;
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

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.message || "هەڵەیەک ڕوویدا لە نوێکردنەوەی قەرزدا");
        return false;
      }

      const { repayment } = await res.json();

      // Update the transaction in Redux with the correct status
      dispatch(updateTransaction(updatedTx));

      // Also add the repayment to Redux so it appears in Customer Ledger History
      if (repayment) {
        dispatch(addRepayment(repayment));
      }

      const paidNow = repayment?.amount
        ? Number(repayment.amount)
        : Number(updatedTx.paid || 0);
      const remaining = Math.max(
        0,
        Number(updatedTx.total || 0) - Number(updatedTx.paid || 0),
      );
      const statusLabel = remaining === 0 ? "تەواو درا" : "بەشێک ماوە";
      toast.success(`دانەوەی قەرز بۆ ${updatedTx.customer}`, {
        description: `بڕی پێدراو: ${paidNow.toLocaleString()} IQD • قەرزی ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      return true;
    } catch {
      toast.error("هەڵەیەک ڕوویدا لە نوێکردنەوەی قەرزدا");
      return false;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <LoanFilterBar
        filter={filter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
      />

      <LoanStatsCards
        uniqueDebtors={uniqueDebtors}
        totalLoansCount={totalLoansCount}
        totalDebt={totalDebt}
      />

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
          defaultStatus="not_paid"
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
