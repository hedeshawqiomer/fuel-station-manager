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
};

const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    setInitialData: (state, action) => {
      state.transactions = action.payload.transactions || [];
      state.customers = action.payload.customers || [];
      state.prices = action.payload.prices || [];
    },

    addTransaction: (state, action) => {
      const newTx = {
        ...action.payload,
        dateUnix: action.payload.dateUnix || getUnixTimestamp(),
        paymentStatus: normalizePaymentStatus(
          action.payload.paymentStatus,
          action.payload.paidAmount,
          action.payload.totalAmount,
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
        state.transactions[index] = {
          ...action.payload,
          paymentStatus: normalizePaymentStatus(
            action.payload.paymentStatus,
            action.payload.paidAmount,
            action.payload.totalAmount,
          ),
        };
      }
    },

    addCustomer: (state, action) => {
      state.customers.unshift(action.payload);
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
  },
});

export const {
  setInitialData,
  addTransaction,
  updateTransaction,
  addCustomer,
  deleteCustomer,
  updatePrices,
} = dataSlice.actions;

export default dataSlice.reducer;
