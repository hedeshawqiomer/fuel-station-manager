import "./globals.css";
import React from "react";
import { Toaster } from "sonner";
import ClientProvider from "../Components/ClientProvider"; // We'll create this to wrap client-only Redux logic

export const metadata = {
  title: "Fuel POS",
  description: "Professional Fuel Station Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ku" dir="rtl">
      <body className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 antialiased overflow-hidden">
        <ClientProvider>
          {children}
          <Toaster position="top-center" richColors />
        </ClientProvider>
      </body>
    </html>
  );
}
