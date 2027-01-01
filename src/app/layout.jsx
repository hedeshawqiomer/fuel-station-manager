import "./globals.css";
import React from "react";
import { Toaster } from "sonner";
import localFont from "next/font/local";
import ClientProvider from "../Components/ClientProvider"; // We'll create this to wrap client-only Redux logic

const nrtFont = localFont({
  src: "../../public/fonts/NRT-Reg.ttf",
  variable: "--font-nrt",
  display: "swap",
});

export const metadata = {
  title: "Fuel POS",
  description: "Professional Fuel Station Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ku" dir="rtl" className={nrtFont.variable}>
      <body className={`${nrtFont.className} bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 antialiased overflow-hidden`}>
        <ClientProvider>
          {children}
          <Toaster
            position="top-center"
            richColors
            dir="rtl"
            toastOptions={{
              style: {
                fontFamily: "var(--font-nrt), system-ui, sans-serif",
                padding: "16px 20px",
                borderRadius: "14px",
              },
              classNames: {
                toast: "shadow-2xl border",
                title: "text-[15px] font-bold leading-snug",
                description: "text-[13px] opacity-90 mt-1 leading-relaxed",
                actionButton: "text-xs font-bold px-3.5 py-2 rounded-lg",
                cancelButton: "text-xs font-semibold px-3 py-2 rounded-lg",
              },
            }}
          />
        </ClientProvider>
      </body>
    </html>
  );
}
