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
      const matchesCustomer =
        filter === "All" || normalize(t.customer) === normalize(filter);

      let matchesDate = true;
      if (startDate || endDate) {
        const parts = t.date.split("/"); // [dd, mm, yyyy]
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

  const { totalAmount, totalPaid, totalRemaining } = useMemo(() => {
    const amount = filtered.reduce((a, b) => a + Number(b.total), 0);
    const paid = filtered.reduce((a, b) => a + Number(b.paid), 0);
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
      tx.id = sale.id; // Map native Next.js generated ID back to Redux state

      dispatch(addTransaction(tx));
      toast.success("فرۆشتنەکە لە سێرڤەری کلاود پاشەکەوتکرا کۆگاش کەمکرایەوە");
    } catch (err) {
      toast.error("هەڵەیەک ڕوویدا لە پاشەکەوتکردن لە کلاود");
    }
  };

  return (
    <div className="p-6">
      {/* HIDDEN RECEIPT COMPONENT FOR PRINTING */}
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
        setEndDate={setEndDate}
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
          defaultStatus="paid"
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
