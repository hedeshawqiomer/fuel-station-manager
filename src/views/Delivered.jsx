import React, { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addTransaction } from "../store/dataSlice";
import AddSaleModal from "../Components/AddSaleModal";
import TransactionDetailsModal from "../Components/TransactionDetailsModal";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Receipt } from "../Components/Receipt";
import DeliveredFilterBar from "../Components/shared/DeliveredFilterBar";
import DeliveredStats from "../Components/shared/DeliveredStats";
import DeliveredGrid from "../Components/shared/DeliveredGrid";
import { normalizePaymentStatus } from "../utils/helper";

export default function Delivered() {
  const dispatch = useDispatch();
  const transactions = useSelector((state) => state.data.transactions);
  const prices = useSelector((state) => state.data.prices);
  const filter = useSelector((state) => state.ui.filter);
  const businessInfo = useSelector((state) => state.auth.user);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [printTx, setPrintTx] = useState(null);

  useEffect(() => {
    if (printTx) {
      setTimeout(() => {
        const el = document.getElementById("printable-receipt");
        if (el) {
          window.print();
        } else {
          alert("Error: Print source element not found!");
        }
      }, 500);
    }
  }, [printTx]);

  const triggerPrint = (tx) => {
    setPrintTx(tx);
  };

  const normalize = (str) => (str ? str.toString().trim().toLowerCase() : "");

  const handleViewDetails = (tx) => {
    setSelectedTx(tx);
    setIsDetailsOpen(true);
  };

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const numPaid = Number(t.paidAmount || t.paid || 0);
      const numTotal = Number(t.totalAmount || t.total || 0);
      const safeStatus = normalizePaymentStatus(
        t.paymentStatus || t.status,
        numPaid,
        numTotal,
      );

      if (safeStatus !== "full_paid") return false;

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

  const { totalAmount, totalPaid, totalRemaining } = useMemo(() => {
    const amount = filtered.reduce(
      (a, b) => a + Number(b.totalAmount || b.total || 0),
      0,
    );
    const paid = filtered.reduce(
      (a, b) => a + Number(b.paidAmount || b.paid || 0),
      0,
    );
    return {
      totalAmount: amount,
      totalPaid: paid,
      totalRemaining: amount - paid,
    };
  }, [filtered]);

  const handleSaveTransaction = async (tx) => {
    try {
      const dbPayload = {
        customerId: tx.customerId,
        fuelProductId: tx.fuelProductId,
        quantity: tx.qty,
        unit: tx.unit, // 👈 FIX: THIS SENDS "بەرمیل" TO THE BACKEND MATH ENGINE!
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
      toast.success(`فرۆشتن بۆ ${tx.customer} تۆمارکرا`, {
        description: `بڕ: ${tx.qty} ${tx.unit} ${tx.fuel} • کۆی گشتی: ${Number(tx.total).toLocaleString()} IQD • ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      return true;
    } catch (err) {
      toast.error("هەڵەیەک ڕوویدا لە پاشەکەوتکردنی فرۆشتنەکە");
      return false;
    }
  };

  return (
    <div className="p-6">
      <div style={{ position: "absolute", top: "-10000px", left: "-10000px" }}>
        <div id="printable-receipt">
          <Receipt transaction={printTx} businessInfo={businessInfo} />
        </div>
      </div>

      <DeliveredFilterBar
        filter={filter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
      />

      <DeliveredStats
        filteredCount={filtered.length}
        totalAmount={totalAmount}
        totalPaid={totalPaid}
        totalRemaining={totalRemaining}
      />

      <div
        onClick={() => setIsModalOpen(true)}
        className="border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-surface-hover transition-all mb-6 group"
      >
        <Plus
          size={32}
          className="text-primary mb-2 group-hover:scale-110 transition-transform"
        />
        <h6 className="font-bold text-text-main">زیادکردنی فرۆشتنێکی نوێ</h6>
      </div>

      <DeliveredGrid
        filteredTransactions={filtered}
        triggerPrint={triggerPrint}
        handleViewDetails={handleViewDetails}
      />

      {isModalOpen && (
        <AddSaleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTransaction}
          defaultStatus="full_paid"
          defaultCustomer={filter === "All" ? "" : filter}
          prices={prices}
        />
      )}
      {isDetailsOpen && selectedTx && (
        <TransactionDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          transaction={selectedTx}
        />
      )}
    </div>
  );
}
