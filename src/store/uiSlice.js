import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    filter: "All",
    isSidebarOpen: true,
    currentPage: "dashboard", // <--- Added this (Default Page)
    isAddSupplierOpen: false,
  },
  reducers: {
    setPage: (state, action) => {
      state.currentPage = action.payload; // <--- Added this Reducer
      state.isSidebarOpen = false; // Auto-close sidebar on mobile when navigating
      state.filter = "All"; // Reset filter when changing pages
    },
    setFilter: (state, action) => {
      state.filter = action.payload;
      state.isSidebarOpen = false;
    },
    setAddSupplierOpen: (state, action) => {
      state.isAddSupplierOpen = action.payload;
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    closeSidebar: (state) => {
      state.isSidebarOpen = false;
    },
  },
});

export const {
  setPage,
  setFilter,
  setAddSupplierOpen,
  toggleSidebar,
  closeSidebar,
} = uiSlice.actions;
export default uiSlice.reducer;
