"use client";

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Toaster } from "sonner";

// --- Original Vite UI Components ---
import FilterSidebar from "../../Components/FilterSidebar";
import Header from "../../Components/Header";
import DashboardView from "../../views/DashBoard";
import PricesView from "../../views/Prices";
import DeliveredView from "../../views/Delivered";
import LoansView from "../../views/Loans";
import CustomersView from "../../views/Customers";
import BusinessInfoView from "../../views/BusinessInfo";
import PurchaseOrdersView from "../../views/PurchaseOrders";

import { toggleSidebar } from "../../store/uiSlice";
import { setInitialData } from "../../store/dataSlice";
import { login } from "../../store/authSlice";

export default function SaaSApplicationLayout() {
  const dispatch = useDispatch();
  const { currentPage, isSidebarOpen } = useSelector((state) => state.ui);

  // --- 🌙 GLOBAL THEME INITIALIZATION ---
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") || "dark";
    const root = window.document.documentElement;
    if (storedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  // --- 🔌 LOAD CLOUD DATA FROM POSTGRES API ---
  useEffect(() => {
    const loadDB = async () => {
      try {
        // Fetch massive data graphs in parallel for performance
        const [salesRes, productsRes, customersRes, authRes, repaymentsRes, suppliersRes, posRes, spRes] =
          await Promise.all([
            fetch("/api/sales"),
            fetch("/api/products"),
            fetch("/api/customers"),
            fetch("/api/auth/me"),
            fetch("/api/repayments"),
            fetch("/api/suppliers"),
            fetch("/api/purchase-orders"),
            fetch("/api/supplier-payments"),
          ]);

        if (salesRes.ok && productsRes.ok && customersRes.ok && authRes.ok && repaymentsRes.ok) {
          const { transactions } = await salesRes.json();
          const { products } = await productsRes.json();
          const { customers } = await customersRes.json();
          const { user } = await authRes.json();
          const { repayments } = await repaymentsRes.json();
          
          let suppliers = [], purchaseOrders = [], supplierPayments = [];
          if (suppliersRes?.ok) { const data = await suppliersRes.json(); suppliers = data.suppliers || []; }
          if (posRes?.ok) { const data = await posRes.json(); purchaseOrders = data.purchaseOrders || []; }
          if (spRes?.ok) { const data = await spRes.json(); supplierPayments = data.supplierPayments || []; }

          // Hydrate Authentication silently in the background
          if (user) {
            dispatch(login(user));
          }

          // 1. Map Sales (Postgres => Vite UI Format)
          const mappedTransactions = transactions.map((tx) => {
            const dateObj = new Date(tx.createdAt);
            const legacyDate = `${String(dateObj.getDate()).padStart(2, "0")}/${String(dateObj.getMonth() + 1).padStart(2, "0")}/${dateObj.getFullYear()}`;

            // Reconstruct the exact Redux payload the legacy UI requires
            return {
              id: tx.id,
              customerId: tx.customerId,
              customer: tx.customer?.name || "گشتی",
              fuelProductId: tx.fuelProductId,
              fuel: tx.fuelType || tx.fuelProduct?.fuelType || "Benzin",
              brand: tx.fuelProduct?.brand || "",
              unit: tx.unit || tx.fuelProduct?.unit || "لیتر",
              qty: tx.quantity,
              price: tx.unitPrice,
              total: tx.totalAmount,
              paid: tx.paidAmount,
              remain: tx.totalAmount - tx.paidAmount,
              status: (() => {
                const total = Number(tx.totalAmount);
                const paid = Number(tx.paidAmount) || 0;
                if (paid >= total && total > 0) return "paid";
                if (paid > 0) return "partial";
                return "not_paid"; // ✅ FIXED: Exact match for the UI dictionary
              })(),
              date: legacyDate,
              time: `${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`,
              note: tx.note || "",
              unitCost: tx.unitCost,
              profit: tx.totalAmount - tx.unitCost * tx.quantity,
            };
          });

          // 2. Map Fuel Products / Pricing
          // ✅ THE FIX: Map Fuel Products and include the Inventory Stock
          const mappedPrices = products.map((p) => ({
            id: p.id,
            product: p.fuelType,
            brand: p.brand,
            unit: p.unit,
            unitPriceIQD: Number(p.unitPriceIqd), // Use Number() for safety
            unitCostIQD: Number(p.unitCostIqd), // Use Number() for safety
            currentStock: Number(p.currentStock || 0), // 👈 THIS WAS THE MISSING LINE!
            lastModified: new Date(p.updatedAt).toLocaleDateString("en-GB"),
          }));

          // 3. Map Customers
          const mappedCustomers = customers.map((c) => ({
            id: c.id,
            name: c.name,
            phone: c.phone || "",
            // Calculate active remaining debt dynamically
            balance: c.balanceIqd || 0,
            status: "active",
          }));

          // Inject Cloud Database into the preserved Vite UI Engine
          dispatch(
            setInitialData({
              transactions: mappedTransactions,
              prices: mappedPrices,
              customers: mappedCustomers,
              repayments: repayments || [],
              suppliers,
              purchaseOrders,
              supplierPayments,
            }),
          );
        }
      } catch (err) {
        console.error("Failed to load Data API from SaaS Backend", err);
      }
    };

    loadDB();
  }, [dispatch]);

  /* 
    We completely ripped out Login.jsx wrapper because Next.js handles 
    route interception dynamically at the Edge before you even reach this file! 
  */

  return (
    <div
      className="flex h-screen overflow-hidden bg-background text-text-main"
      dir="rtl"
    >
      <Toaster
        position="top-center"
        richColors
        theme="system"
        style={{ zIndex: 99999 }}
      />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      {/* Untouched Original Navigation Structure */}
      <FilterSidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <Header />

        {/* Untouched SPA View Engine */}
        <main className="flex-1 overflow-y-auto bg-background custom-scrollbar">
          {currentPage === "dashboard" && <DashboardView />}
          {currentPage === "prices" && <PricesView />}
          {currentPage === "loans" && <LoansView />}
          {currentPage === "delivered" && <DeliveredView />}
          {currentPage === "customers" && <CustomersView />}
          {currentPage === "purchaseOrders" && <PurchaseOrdersView />}
          {currentPage === "businessInfo" && <BusinessInfoView />}
        </main>
      </div>
    </div>
  );
}
