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
  PieChart,
  Percent,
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
      if (t.dateUnix) {
        return isSameDay(new Date(Number(t.dateUnix)), selectedDate);
      }
      if (!t.date) return false;
      const parts = t.date.split("/");
      const txDate = new Date(
        parseInt(parts[2]),
        parseInt(parts[1]) - 1,
        parseInt(parts[0]),
      );
      return isSameDay(txDate, selectedDate);
    });
  }, [selectedDate, transactions]);

  // --- SAAS OPTIMIZED STATS CALCULATION ---
  const {
    dailyTotalMoney,
    dailyTotalPaid,
    dailyTotalDebt,
    dailyTotalProfit,
    fuelStats,
  } = useMemo(() => {
    const stats = {
      dailyTotalMoney: 0,
      dailyTotalPaid: 0,
      dailyTotalDebt: 0,
      dailyTotalProfit: 0,
      fuelStats: {},
    };

    dailyTransactions.forEach((t) => {
      const total = Number(t.totalAmount || t.total || 0);
      const paid = Number(t.paidAmount || t.paid || 0);
      const qty = Number(t.quantity || t.qty || 0);

      // 🧠 SMART MATH: Convert Barrels to Liters for the profit engine!
      const isBarrel = /بەرمیل|barrel/i.test(t.unit);
      const actualLiters = isBarrel ? qty * 160 : qty;

      // Cost is per liter, so multiply by actual volume
      const cost = Number(t.unitCost || 0) * actualLiters;

      stats.dailyTotalMoney += total;
      stats.dailyTotalPaid += paid;
      stats.dailyTotalProfit += total - cost;

      const fuelName = t.fuel || t.fuelProduct?.fuelType || "Unknown";
      const brandName = t.brand || t.fuelProduct?.brand || "";
      const displayName = brandName ? `${fuelName} - ${brandName}` : fuelName;
      
      // We force the summary widget to ALWAYS group by physical Liters
      const key = `${displayName}_لیتر`;

      if (!stats.fuelStats[key]) {
        stats.fuelStats[key] = { name: displayName, unit: "لیتر", qty: 0 };
      }
      // Add the real physical liters to the widget
      stats.fuelStats[key].qty += actualLiters;
    });

    stats.dailyTotalDebt = stats.dailyTotalMoney - stats.dailyTotalPaid;
    return stats;
  }, [dailyTransactions]);

  const profitMarginPercent =
    dailyTotalMoney > 0
      ? ((dailyTotalProfit / dailyTotalMoney) * 100).toFixed(1)
      : 0;

  const isToday = isSameDay(selectedDate, new Date());

  const handleViewDetails = (tx) => {
    setSelectedTx(tx);
    setIsDetailsOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
            <ArrowUpRight className="text-primary" /> پوختەی داشبۆرد
          </h1>
          <p className="text-text-muted text-sm mt-1">
            کورتەیەک لە چالاکییەکانی بازرگانی ئەمڕۆ.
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
              className="p-2 hover:bg-surface-active text-text-muted rounded-lg"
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
              className="p-2 hover:bg-surface-active text-text-muted rounded-lg"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="کۆی فرۆشتن"
          value={dailyTotalMoney}
          suffix="IQD"
          icon={DollarSign}
          color="text-text-muted"
          valueColor="text-text-main"
        />
        <StatCard
          title="قازانجی گشتی"
          value={dailyTotalProfit}
          suffix="IQD"
          icon={PieChart}
          color="text-primary"
          valueColor="text-text-main"
        />
        <StatCard
          title="ڕێژەی قازانج"
          value={profitMarginPercent}
          suffix="%"
          icon={Percent}
          color="text-text-muted"
          valueColor="text-text-main"
        />
        <StatCard
          title="قەرزەکان"
          value={dailyTotalDebt}
          suffix="IQD"
          icon={BookOpen}
          color="text-[#F59E0B]"
          valueColor="text-[#F59E0B]"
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
