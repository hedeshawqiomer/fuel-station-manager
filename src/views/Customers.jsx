import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addCustomer,
  deleteCustomer,
  addRepayment,
  updateCustomerDetails,
  updateTransaction,
} from "../store/dataSlice";
import { Users, Plus, Search, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import CustomerGrid from "../Components/shared/CustomerGrid";
import AddCustomerModal from "../Components/shared/AddCustomerModal";
import PayDebtModal from "../Components/PayDebtModal";
import CustomerLedgerModal from "../Components/CustomerLedgerModal";

export default function Customers() {
  const dispatch = useDispatch();
  const customers = useSelector((state) => state.data.customers);
  const transactions = useSelector((state) => state.data.transactions);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPayDebtOpen, setIsPayDebtOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [selectedDebtCustomer, setSelectedDebtCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // COMPUTE REAL DEBT from all transactions (not just balanceIqd)
  const customersWithRealDebt = customers.map((c) => {
    const customerTxs = transactions.filter((t) => t.customerId === c.id);
    const realDebt = customerTxs.reduce((sum, tx) => {
      const total = Number(tx.totalAmount || tx.total || 0);
      const paid = Number(tx.paidAmount || tx.paid || 0);
      return sum + Math.max(0, total - paid);
    }, 0);
    return { ...c, balance: realDebt };
  });

  const filteredCustomers = customersWithRealDebt.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleAdd = async ({ name, phone }) => {
    if (!name.trim()) return toast.error("تکایە ناوی کڕیار بنووسە");
    if (!phone.trim()) return toast.error("تکایە ژمارەی مۆبایل بنووسە");

    const exists = customers.some(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (exists) {
      toast.error("ئەم کڕیارە پێشتر تۆمارکراوە!");
      return false;
    }

    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });

      if (!res.ok) throw new Error("API failed");
      const { customer } = await res.json();

      dispatch(addCustomer(customer));
      toast.success("کڕیار بە سەرکەوتوویی زیادکرا");
      return true;
    } catch (error) {
      toast.error("کێشەیەک ڕوویدا لە تۆمارکردندا");
      return false;
    }
  };

  const handleDelete = (id) => {
    toast("دڵنیایت لە سڕینەوەی ئەم کڕیارە؟", {
      action: {
        label: "بەڵێ، بیسڕەوە",
        onClick: async () => {
          if (deletingId) return;
          setDeletingId(id);
          try {
            const res = await fetch("/api/customers", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id }),
            });

            if (!res.ok) {
              const err = await res.json();
              throw new Error(err.message || "Failed");
            }

            dispatch(deleteCustomer(id));
            toast.success("کڕیارەکە بە سەرکەوتوویی سڕایەوە");
          } catch (error) {
            toast.error(error.message || "ناتوانیت بیسڕیتەوە!");
          } finally {
            setDeletingId(null);
          }
        },
      },
      cancel: { label: "نەخێر" },
      duration: 5000,
      icon: <AlertTriangle className="text-amber-500" size={20} />,
    });
  };

  const submitDebtPayment = async (payload) => {
    try {
      const res = await fetch("/api/repayments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("API failed");

      const { repayment, updatedCustomer, updatedTransactions } =
        await res.json();

      dispatch(addRepayment(repayment));
      dispatch(updateCustomerDetails(updatedCustomer));

      // Update any individual transactions that got paid off by this generic payment
      if (updatedTransactions && updatedTransactions.length > 0) {
        // We import updateTransaction from dataSlice at top of file
        updatedTransactions.forEach((tx) => dispatch(updateTransaction(tx)));
      }

      const customerName =
        selectedDebtCustomer?.name || updatedCustomer?.name || "کڕیار";
      const remaining = Math.max(
        0,
        Number(selectedDebtCustomer?.balance || 0) - Number(payload.amount || 0),
      );
      const statusLabel = remaining === 0 ? "تەواو درا" : "بەشێک ماوە";
      toast.success(`وەرگرتنی قەرز لە ${customerName}`, {
        description: `بڕی پێدراو: ${Number(payload.amount).toLocaleString()} IQD • قەرزی ماوە: ${remaining.toLocaleString()} IQD (${statusLabel})`,
      });
      setIsPayDebtOpen(false);
    } catch (error) {
      toast.error("هەڵەیەک ڕوویدا لە پاشەکەوتکردنی پارەدا");
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-main">
            <Users className="text-primary" /> بەڕێوەبردنی کڕیاران
          </h1>
          <p className="text-text-muted text-sm mt-1">
            لیستی هەموو کڕیارەکان و بەڕێوەبردنیان
          </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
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

      <CustomerGrid
        filteredCustomers={filteredCustomers}
        handleDelete={handleDelete}
        deletingId={deletingId}
        onPayDebt={(c) => {
          setSelectedDebtCustomer(c);
          setIsPayDebtOpen(true);
        }}
        onViewHistory={(c) => {
          setSelectedDebtCustomer(c);
          setIsLedgerOpen(true);
        }}
      />

      <AddCustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAdd}
      />

      <PayDebtModal
        isOpen={isPayDebtOpen}
        onClose={() => setIsPayDebtOpen(false)}
        customer={selectedDebtCustomer}
        onSave={submitDebtPayment}
      />

      <CustomerLedgerModal
        isOpen={isLedgerOpen}
        onClose={() => setIsLedgerOpen(false)}
        customer={selectedDebtCustomer}
      />
    </div>
  );
}
