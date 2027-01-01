"use client";

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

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

  // --- GLOBAL THEME INITIALIZATION ---
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") || "dark";
    const root = window.document.documentElement;
    if (storedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  // --- LOAD CLOUD DATA FROM POSTGRES API ---
  useEffect(() => {
    const loadDB = async () => {
      try {
        const [
          salesRes,
          productsRes,
          customersRes,
          authRes,
          repaymentsRes,
          suppliersRes,
          poRes,
          supplierPaymentsRes,
        ] = await Promise.all([
          fetch("/api/sales"),
          fetch("/api/products"),
          fetch("/api/customers"),
          fetch("/api/auth/me"),
          fetch("/api/repayments"),
          fetch("/api/suppliers"),
          fetch("/api/purchase-orders"),
          fetch("/api/supplier-payments"),
        ]);

        if (salesRes.ok && productsRes.ok && customersRes.ok && authRes.ok) {
          const { transactions } = await salesRes.json();
          const { products } = await productsRes.json();
          const { customers } = await customersRes.json();
          const { user } = await authRes.json();

          const repayments = repaymentsRes.ok
            ? (await repaymentsRes.json()).repayments || []
            : [];
          const suppliers = suppliersRes.ok
            ? (await suppliersRes.json()).suppliers || []
            : [];
          const purchaseOrders = poRes.ok
            ? (await poRes.json()).purchaseOrders || []
            : [];
          const supplierPayments = supplierPaymentsRes.ok
            ? (await supplierPaymentsRes.json()).supplierPayments || []
            : [];

          if (user) {
            dispatch(login(user));
          }

          const mappedTransactions = transactions.map((tx) => {
            const dateObj = new Date(tx.createdAt);
            const legacyDate = `${String(dateObj.getDate()).padStart(2, "0")}/${String(dateObj.getMonth() + 1).padStart(2, "0")}/${dateObj.getFullYear()}`;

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
                return "Not Paid";
              })(),
              date: legacyDate,
              dateUnix: tx.dateUnix ? Number(tx.dateUnix) : dateObj.getTime(),
              time: `${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`,
              note: tx.note || "",
              unitCost: tx.unitCost,
              profit: tx.totalAmount - tx.unitCost * tx.quantity,
            };
          });

          const mappedPrices = products.map((p) => ({
            id: p.id,
            product: p.fuelType,
            brand: p.brand,
            unit: p.unit,
            unitPriceIQD: Number(p.unitPriceIqd || 0),
            unitCostIQD: Number(p.unitCostIqd || 0),
            currentStock: Number(p.currentStock || 0),
            lastModified: new Date(p.updatedAt).toLocaleDateString("en-GB"),
          }));

          const mappedCustomers = customers.map((c) => ({
            id: c.id,
            name: c.name,
            phone: c.phone || "",
            balance: c.balanceIqd || 0,
            status: "active",
          }));

          dispatch(
            setInitialData({
              transactions: mappedTransactions,
              prices: mappedPrices,
              customers: mappedCustomers,
              repayments,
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

  return (
    <div
      className="flex h-screen overflow-hidden bg-background text-text-main"
      dir="rtl"
    >
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <FilterSidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <Header />

        <main className="flex-1 overflow-y-auto bg-background custom-scrollbar">
          {currentPage === "dashboard" && <DashboardView />}
          {currentPage === "prices" && <PricesView />}
          {currentPage === "loans" && <LoansView />}
          {currentPage === "delivered" && <DeliveredView />}
          {currentPage === "purchaseOrders" && <PurchaseOrdersView />}
          {currentPage === "customers" && <CustomersView />}
          {currentPage === "businessInfo" && <BusinessInfoView />}
        </main>
      </div>
    </div>
  );
}
