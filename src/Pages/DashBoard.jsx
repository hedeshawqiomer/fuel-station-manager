import React, { useState, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import TransactionDetailsModal from "../Components/TransactionDetailsModal";
import StatCard from "../Components/shared/StatCard";
import { RecentTransactionsTable } from "../Components/shared/RecentTransactionsTable";
import { FuelStatsCard } from "../Components/shared/FuelStatsCard";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  DollarSign,
  Wallet,
  BookOpen,
} from "lucide-react";

const Dashboard = () => {
  const transactions = useSelector((state) => state.data.transactions);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTx, setSelectedTx] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const dateInputRef = useRef(null);

  const isSameDay = (date1, date2) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const formatDisplayDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${d}/${m}/${y}`;
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d);
  };

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d);
  };

  const dailyTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!t.date) return false;
      const parts = t.date.split("/");
      if (parts.length !== 3) return false;
      // Convert DD/MM/YYYY to JS Date
      const txDate = new Date(
        parseInt(parts[2]),
        parseInt(parts[1]) - 1,
        parseInt(parts[0]),
      );
      return isSameDay(txDate, selectedDate);
    });
  }, [selectedDate, transactions]);

  // --- STATS CALCULATION ---
  const { dailyTotalMoney, dailyTotalPaid, dailyTotalDebt, fuelStats } =
    useMemo(() => {
      const stats = {
        dailyTotalMoney: 0,
        dailyTotalPaid: 0,
        dailyTotalDebt: 0,
        fuelStats: {},
      };

      dailyTransactions.forEach((t) => {
        stats.dailyTotalMoney += Number(t.total) || 0;
        stats.dailyTotalPaid += Number(t.paid) || 0;

        const key = `${t.fuel}_${t.unit}`;
        if (!stats.fuelStats[key]) {
          stats.fuelStats[key] = { name: t.fuel, unit: t.unit, qty: 0 };
        }
        stats.fuelStats[key].qty += Number(t.qty) || 0;
      });

      stats.dailyTotalDebt = stats.dailyTotalMoney - stats.dailyTotalPaid;
      return stats;
    }, [dailyTransactions]);

  const isToday = isSameDay(selectedDate, new Date());

  const handleViewDetails = (tx) => {
    setSelectedTx(tx);
    setIsDetailsOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-center md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            <ArrowUpRight className="text-primary" /> پوختەی داشبۆرد
          </h1>
          <p className="text-text-muted text-sm mt-1">
            کورتەیەک لە چالاکییەکانی بازرگانی.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="flex items-center bg-surface-hover border border-border p-1 rounded-xl shadow-lg relative">
            <input
              type="date"
              ref={dateInputRef}
              className="absolute opacity-0 w-0 h-0"
              onChange={(e) => {
                if (e.target.valueAsDate) setSelectedDate(e.target.valueAsDate);
              }}
            />
            <button
              onClick={handleNextDay}
              className="p-2 hover:bg-surface-active text-text-muted hover:text-text-main rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
            <div
              onClick={() => dateInputRef.current.showPicker()}
              className="flex flex-col items-center px-4 min-w-[140px] border-x border-border cursor-pointer hover:bg-surface-active rounded mx-1 py-1"
            >
              <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                {isToday ? "ئەمڕۆ" : "بەرواری دیاریکراو"}
              </span>
              <div className="flex items-center gap-2 text-text-main font-mono font-bold text-sm mt-0.5">
                <CalendarIcon size={14} className="text-primary" />{" "}
                {formatDisplayDate(selectedDate)}
              </div>
            </div>
            <button
              onClick={handlePrevDay}
              className="p-2 hover:bg-surface-active text-text-muted hover:text-text-main rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            {!isToday && (
              <button
                onClick={() => setSelectedDate(new Date())}
                className="mr-2 text-[10px] bg-primary/10 text-primary px-2 py-1 rounded hover:bg-primary/20 border border-primary/20 font-bold"
              >
                ئەمڕۆ
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="کۆی فرۆشتن"
          value={dailyTotalMoney}
          suffix="IQD"
          icon={DollarSign}
          color="text-primary"
        />
        <StatCard
          title="پارەی وەرگیراو"
          value={dailyTotalPaid}
          suffix="IQD"
          icon={Wallet}
          color="text-emerald-500"
        />
        <StatCard
          title="قەرزەکان"
          value={dailyTotalDebt}
          suffix="IQD"
          icon={BookOpen}
          color="text-amber-500"
        />

        <FuelStatsCard fuelStats={fuelStats} />
      </div>

      <RecentTransactionsTable 
        transactions={dailyTransactions}
        onViewDetails={handleViewDetails}
      />

      {isDetailsOpen && selectedTx && (
        <TransactionDetailsModal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          transaction={selectedTx}
        />
      )}
    </div>
  );
};
export default Dashboard;