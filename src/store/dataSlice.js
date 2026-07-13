// src/store/dataSlice.js
import { createSlice } from "@reduxjs/toolkit";
import {
  isDuplicateTransaction,
  normalizePaymentStatus,
  getUnixTimestamp,
} from "../utils/helper";

const initialState = {
  transactions: [],
  customers: [],
  prices: [],
  repayments: [], // <-- PHASE 4: REPAYMENT LEDGER
  // --- PHASE 5: ACCOUNTS PAYABLE ---
  suppliers: [],
  purchaseOrders: [],
  supplierPayments: [],
};

const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    setInitialData: (state, action) => {
      state.transactions = action.payload.transactions || [];
      state.customers = action.payload.customers || [];
      state.prices = action.payload.prices || [];
      state.repayments = action.payload.repayments || [];
      state.suppliers = action.payload.suppliers || [];
      state.purchaseOrders = action.payload.purchaseOrders || [];
      state.supplierPayments = action.payload.supplierPayments || [];
    },

    // --- PHASE 4: UPDATE CUSTOMER PROFILE LIVE ---
    updateCustomerDetails: (state, action) => {
      const index = state.customers.findIndex(
        (c) => c.id === action.payload.id,
      );
      if (index !== -1) {
        state.customers[index] = {
          ...state.customers[index],
          ...action.payload,
        };
      }
    },

    addRepayment: (state, action) => {
      state.repayments.unshift(action.payload);
    },

    addTransaction: (state, action) => {
      const newTx = {
        ...action.payload,
        dateUnix: action.payload.dateUnix || getUnixTimestamp(),
        paymentStatus: normalizePaymentStatus(
          action.payload.paymentStatus || action.payload.status,
          action.payload.paidAmount !== undefined
            ? action.payload.paidAmount
            : action.payload.paid,
          action.payload.totalAmount !== undefined
            ? action.payload.totalAmount
            : action.payload.total,
        ),
      };

      // SAAS PROTECTION: Prevent double-clicking submits
      if (isDuplicateTransaction(newTx, state.transactions)) {
        console.warn("Duplicate transaction blocked by Redux");
        return;
      }

      state.transactions.unshift(newTx);
    },

    updateTransaction: (state, action) => {
      const index = state.transactions.findIndex(
        (t) => t.id === action.payload.id,
      );
      if (index !== -1) {
        const oldTx = state.transactions[index];
        const newPaid =
          action.payload.paidAmount !== undefined
            ? action.payload.paidAmount
            : action.payload.paid;
        const newTotal =
          action.payload.totalAmount !== undefined
            ? action.payload.totalAmount
            : action.payload.total;

        state.transactions[index] = {
          ...oldTx,
          ...action.payload,
          total: newTotal !== undefined ? newTotal : oldTx.total,
          paid: newPaid !== undefined ? newPaid : oldTx.paid,
          paymentStatus: normalizePaymentStatus(
            action.payload.paymentStatus ||
              action.payload.status ||
              oldTx.paymentStatus,
            newPaid !== undefined ? newPaid : oldTx.paid,
            newTotal !== undefined ? newTotal : oldTx.total,
          ),
        };
      }
    },

    addCustomer: (state, action) => {
      state.customers.unshift(action.payload);
    },

    setCustomers: (state, action) => {
      state.customers = action.payload || [];
    },

    // --- SAAS FIX: SOFT DELETE / SAFE DELETE ---
    deleteCustomer: (state, action) => {
      const idToDelete = action.payload;

      // We remove them from the UI list...
      state.customers = state.customers.filter((c) => c.id !== idToDelete);

      // BUT WE NEVER DELETE THEIR TRANSACTIONS!
      // If you delete the transactions, your profit/loss calculations for the month will be ruined.
      // The transactions stay in the database so the money is still accounted for.
    },

    updatePrices: (state, action) => {
      state.prices = action.payload;
    },

    // --- PHASE 5: ACCOUNTS PAYABLE REDUCERS ---
    addSupplier: (state, action) => {
      state.suppliers.unshift(action.payload);
    },
    updateSupplier: (state, action) => {
      const index = state.suppliers.findIndex(
        (s) => s.id === action.payload.id,
      );
      if (index !== -1) {
        state.suppliers[index] = {
          ...state.suppliers[index],
          ...action.payload,
        };
      }
    },
    addPurchaseOrder: (state, action) => {
      state.purchaseOrders.unshift(action.payload);
    },
    updatePurchaseOrder: (state, action) => {
      const index = state.purchaseOrders.findIndex(
        (p) => p.id === action.payload.id,
      );
      if (index !== -1) {
        state.purchaseOrders[index] = {
          ...state.purchaseOrders[index],
          ...action.payload,
        };
      }
    },
    deletePurchaseOrder: (state, action) => {
      state.purchaseOrders = state.purchaseOrders.filter(
        (p) => p.id !== action.payload
      );
    },
    addSupplierPayment: (state, action) => {
      state.supplierPayments.unshift(action.payload);
    },
  },
});

export const {
  setInitialData,
  addTransaction,
  updateTransaction,
  addCustomer,
  setCustomers,
  deleteCustomer,
  updatePrices,
  updateCustomerDetails,
  addRepayment,
  addSupplier,
  updateSupplier,
  addPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  addSupplierPayment,
} = dataSlice.actions;

export default dataSlice.reducer;
