import React, { useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setPage, setFilter, setAddSupplierOpen } from "../store/uiSlice";
import { normalizePaymentStatus } from "../utils/helper";
import {
  Home,
  Tag,
  Banknote,
  Grid,
  Users,
  X,
  Droplet,
  LayoutGrid,
  Truck,
  Building2,
  Plus,
  Globe,
} from "lucide-react";

export default function FilterSidebar() {
  const dispatch = useDispatch();

  // --- Redux State ---
  const {
    isSidebarOpen,
    currentPage,
    filter: activeFilter,
  } = useSelector((state) => state.ui);
  const user = useSelector((state) => state.auth.user);
  const {
    customers,
    transactions,
    suppliers = [],
    purchaseOrders = [],
  } = useSelector((state) => state.data);

  // --- Local State ---
  const [searchTerm, setSearchTerm] = useState("");

  const showCustomerList = ["loans", "delivered"].includes(currentPage);
  const showSupplierList = currentPage === "purchaseOrders";

  // --- HELPER: Normalize Strings ---
  // This makes "Ali" == "ali " and "Paid" == "paid"
  const normalize = (str) => (str ? str.toString().trim().toLowerCase() : "");

  // 1. FILTER TRANSACTIONS (Matches exact logic of actual pages)
  const pageTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const numPaid = Number(t.paidAmount || t.paid || 0);
      const numTotal = Number(t.totalAmount || t.total || 0);
      const safeStatus = normalizePaymentStatus(
        t.paymentStatus || t.status,
        numPaid,
        numTotal,
      );

      if (currentPage === "loans") {
        // Loans page only shows unpaid or partially paid
        return safeStatus !== "full_paid";
      } else if (currentPage === "delivered") {
        // Delivered page only shows fully paid
        return safeStatus === "full_paid";
      }
      return true; // Dashboard or other pages
    });
  }, [transactions, currentPage]);

  // 2. CALCULATE COUNTS (The Performance Fix)
  const customerCounts = useMemo(() => {
    const counts = {};
    pageTransactions.forEach((t) => {
      // Use normalized name as key so "Ali" matches "ali"
      const nameKey = normalize(t.customer);
      if (nameKey) {
        counts[nameKey] = (counts[nameKey] || 0) + 1;
      }
    });
    return counts;
  }, [pageTransactions]);

  // 3. FILTER CUSTOMERS & SUPPLIERS
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) =>
      normalize(c.name).includes(normalize(searchTerm)),
    );
  }, [customers, searchTerm]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) =>
      normalize(s.name).includes(normalize(searchTerm)),
    );
  }, [suppliers, searchTerm]);

  return (
    <aside
      className={`
        fixed top-0 right-0 h-full w-[280px] bg-background border-l border-border z-50 
        transition-transform duration-300 ease-in-out flex flex-col
        lg:static lg:translate-x-0 
        ${isSidebarOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"} 
      `}
    >
      {/* HEADER */}
      <div className="p-6 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-black shadow-[0_0_15px_rgba(182,255,0,0.3)]">
            <Droplet size={24} strokeWidth={2.5} className="fill-black/20" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tight leading-none text-text-main">
              شوێنی
            </span>
            <span className="text-lg font-black tracking-tight leading-none text-primary">
              {user?.name || "بەڕێوەبەر"}
            </span>
          </div>
        </div>
        <button
          onClick={() => dispatch(setPage(currentPage))}
          className="lg:hidden text-text-muted hover:text-text-main"
        >
          <X size={24} />
        </button>
      </div>

      {/* NAVIGATION */}
      <div className="p-3 space-y-1">
        <NavItem
          icon={<Home size={18} />}
          label="سەرەکی"
          active={currentPage === "dashboard"}
          onClick={() => dispatch(setPage("dashboard"))}
        />
        <NavItem
          icon={<Tag size={18} className="shrink-0" />}
          label="نرخی ئەمڕۆ و بڕی بەردەست"
          labelClassName="text-xs whitespace-nowrap"
          active={currentPage === "prices"}
          onClick={() => dispatch(setPage("prices"))}
        />
        <NavItem
          icon={<Banknote size={18} />}
          label="قەرزەکان"
          active={currentPage === "loans"}
          onClick={() => dispatch(setPage("loans"))}
        />
        <NavItem
          icon={<Grid size={18} />}
          label="تۆماری فرۆشتن"
          active={currentPage === "delivered"}
          onClick={() => dispatch(setPage("delivered"))}
        />
        <div className="my-2.5 border-t-2 border-border mx-2" />
        <NavItem
          icon={<Truck size={18} />}
          label="کڕین و دابینکەرەکان"
          active={currentPage === "purchaseOrders"}
          onClick={() => dispatch(setPage("purchaseOrders"))}
        />
      </div>

      {/* CUSTOMER FILTERS */}
      {showCustomerList && (
        <div className="flex flex-col flex-1 min-h-0 border-t border-border mt-2 animate-in fade-in slide-in-from-top-2">
          <div className="px-4 py-3 flex items-center gap-2 text-primary">
            <Users size={18} />
            <span className="font-bold text-sm">کڕیارەکان</span>
          </div>
          <div className="px-3 pb-2">
            <input
              type="search"
              placeholder="گەڕان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-hover border border-border rounded-lg px-3 py-2 text-sm text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
            />
          </div>
          <ul className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
            <li
              onClick={() => dispatch(setFilter("All"))}
              className={`flex justify-between items-center p-2.5 rounded-lg cursor-pointer transition-all ${
                activeFilter === "All"
                  ? "bg-primary/[0.12] text-primary font-semibold"
                  : "hover:bg-surface-hover text-text-muted"
              }`}
            >
              <div className="flex items-center gap-2">
                <LayoutGrid size={14} />
                <span className="text-sm">گشتی</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  activeFilter === "All"
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-text-muted"
                }`}
              >
                {pageTransactions.length}
              </span>
            </li>

            {filteredCustomers.length === 0 ? (
              <div className="text-center py-4 text-xs text-text-muted">
                نەدۆزرایەوە
              </div>
            ) : (
              filteredCustomers.map((c) => (
                <FilterItem
                  key={c.id}
                  label={c.name}
                  // FIX: Lookup using normalized name
                  count={customerCounts[normalize(c.name)] || 0}
                  active={activeFilter === c.name}
                  onClick={() => dispatch(setFilter(c.name))}
                />
              ))
            )}
          </ul>
        </div>
      )}

      {/* SUPPLIER FILTERS (Matches Loan/Delivered sidebar pattern) */}
      {showSupplierList && (
        <div className="flex flex-col flex-1 min-h-0 border-t border-border mt-2 animate-in fade-in slide-in-from-top-2">
          <div className="px-4 py-3 flex items-center justify-between text-primary">
            <div className="flex items-center gap-2">
              <Building2 size={18} />
              <span className="font-bold text-sm">دابینکەرەکان</span>
            </div>
            <button
              onClick={() => dispatch(setAddSupplierOpen(true))}
              className="text-primary hover:bg-primary/10 p-1 rounded-lg transition-colors"
              title="زیادکردنی دابینکەر"
            >
              <Plus size={18} />
            </button>
          </div>
          <div className="px-3 pb-2">
            <input
              type="search"
              placeholder="گەڕان بۆ دابینکەر..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-hover border border-border rounded-lg px-3 py-2 text-sm text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
            />
          </div>
          <ul className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar pb-4">
            <li
              onClick={() => dispatch(setFilter("All"))}
              className={`flex justify-between items-center p-2.5 rounded-lg cursor-pointer transition-all ${
                activeFilter === "All"
                  ? "bg-primary/[0.12] text-primary font-semibold"
                  : "hover:bg-surface-hover text-text-muted"
              }`}
            >
              <div className="flex items-center gap-2">
                <Globe size={14} />
                <span className="text-sm">گشت کڕینەکان</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  activeFilter === "All"
                    ? "bg-primary text-white"
                    : "bg-surface border border-border text-text-muted"
                }`}
              >
                {purchaseOrders.length}
              </span>
            </li>

            {filteredSuppliers.length === 0 ? (
              <div className="text-center py-4 text-xs text-text-muted">
                هیچ دابینکەرێک نەدۆزرایەوە
              </div>
            ) : (
              filteredSuppliers.map((sup) => {
                const isSelected = activeFilter === sup.id;
                const hasDebt = Number(sup.balanceIqd || 0) > 0;
                return (
                  <li
                    key={sup.id}
                    onClick={() => dispatch(setFilter(sup.id))}
                    className={`flex justify-between items-center p-2.5 rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? "bg-primary/[0.12] text-primary font-semibold"
                        : "hover:bg-surface-hover text-text-muted hover:text-text-main"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          hasDebt ? "bg-red-500" : "bg-emerald-500"
                        }`}
                      />
                      <span className="text-sm truncate">{sup.name}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        hasDebt
                          ? "bg-red-500/10 text-red-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}
                    >
                      {Number(sup.balanceIqd || 0).toLocaleString()}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </aside>
  );
}

const NavItem = ({ icon, label, active, onClick, labelClassName = "" }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
      active
        ? "text-primary bg-primary/[0.12] font-semibold"
        : "text-text-muted hover:bg-surface-hover hover:text-text-main"
    }`}
  >
    {icon} <span className={labelClassName}>{label}</span>
  </button>
);

const FilterItem = ({ label, count, active, onClick }) => (
  <li
    onClick={onClick}
    className={`flex justify-between items-center p-2.5 rounded-lg cursor-pointer transition-all ${
      active
        ? "bg-surface-active text-text-main border-r-2 border-primary"
        : "hover:bg-surface-hover text-text-muted hover:text-text-main"
    }`}
  >
    <span className="text-sm truncate">{label}</span>
    <span
      className={`text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[24px] text-center ${
        active
          ? "bg-primary text-black"
          : "bg-surface border border-border text-text-muted"
      }`}
    >
      {count}
    </span>
  </li>
);
