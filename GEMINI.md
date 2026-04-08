# Fuel POS — Enterprise Gas Station Management System
# Full Project Context for AI Continuation

---

## 🏗️ TECH STACK (Verified from package.json)

- **Framework:** Next.js 14.2 (App Router) — `/src/app/` directory
- **Database:** PostgreSQL (Supabase hosted)  
- **ORM:** Prisma 6.19 — schema at `prisma/schema.prisma`
- **State Management:** Redux Toolkit 2.5 + React-Redux 9.2 — `src/store/`
- **Styling:** Tailwind CSS 3.4 + `tailwindcss-animate` plugin
  - Custom design system via CSS variables in `src/app/globals.css`
  - Theme tokens mapped in `tailwind.config.js` (e.g., `bg-surface`, `text-text-main`, `border-border`, etc.)
  - Dark/Light mode via `.dark` class on `<html>` element (`darkMode: "class"`)
  - Font: **Vazirmatn** (Google Fonts, imported in globals.css)
- **Icons:** Lucide React 0.474
- **Auth:** JWT via `jose` library — HTTP-only cookies, 24h expiry — `src/lib/auth.js`
- **Toasts:** Sonner 1.7
- **Printing:** react-to-print 3.2
- **Validation:** Zod 4.3
- **Language:** Kurdish (Soranî) RTL interface, `dir="rtl"` applied globally
- **Currency:** Iraqi Dinar (IQD), no decimals in display, stored as `Decimal(15,2)` in DB
- **React:** 18.3 (NOT React 19)

---

## 🎨 STYLING SYSTEM (Tailwind + CSS Variables)

The project uses **Tailwind CSS v3** with a custom design token system. Colors are defined as HSL CSS variables in `globals.css` and mapped into `tailwind.config.js`.

### CSS Variables (defined in `globals.css` → `@layer base`):
```css
/* LIGHT MODE */
--background: 220 15% 90%;
--surface: 0 0% 100%;
--surface-hover: 220 15% 96%;
--surface-active: 220 15% 88%;
--border: 220 13% 82%;
--primary: 142 76% 36%;       /* Green */
--text-main: 0 0% 0%;         /* Black */
--text-muted: 0 0% 0%;        /* Black (no gray per user request) */

/* DARK MODE (.dark class) */
--background: 0 0% 0%;        /* Pure Black */
--surface: 0 0% 9%;
--primary: 84 100% 50%;       /* Neon Green #b6ff00 */
--text-main: 0 0% 100%;       /* White */
--text-muted: 215 16% 65%;    /* Gray */
```

### Tailwind Config maps these to utility classes:
- `bg-background`, `bg-surface`, `bg-surface-hover`, `bg-surface-active`
- `text-text-main`, `text-text-muted`, `text-text-inverse`
- `border-border`, `border-border-light`
- `bg-primary`, `bg-primary-hover`, `text-primary`
- `shadow-neon`, `shadow-neon-hover`

### Pre-built component classes (in `globals.css` → `@layer utilities`):
- `.card-base` — `bg-surface border border-border rounded-2xl overflow-hidden`
- `.btn-primary` — neon green button with glow shadow
- `.btn-secondary` — surface-colored outlined button
- `.btn-danger` — red tinted button
- `.custom-scrollbar` — thin styled scrollbar

### ⚠️ STYLING RULES:
1. **USE the design tokens** (`bg-surface`, `text-text-main`, `border-border`) — NOT raw Tailwind colors like `bg-gray-800`.
2. **EXCEPTION:** Semantic Tailwind colors like `text-red-400`, `bg-emerald-500/10`, `text-blue-400` ARE used directly for status indicators.
3. All global input/select/textarea styles are defined in `@layer base` — they auto-inherit the design system.

---

## 📁 PROJECT STRUCTURE

```
my-project/
├── prisma/schema.prisma          # Single source of truth for DB models
├── tailwind.config.js            # Tailwind theme with CSS variable mapping
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind directives + CSS variables + component classes
│   │   ├── layout.jsx            # Root layout
│   │   ├── dashboard/page.jsx    # THE MAIN SPA — all views rendered here
│   │   ├── login/page.jsx        # Login page
│   │   ├── api/                  # REST API routes (Next.js Route Handlers)
│   │   │   ├── auth/             # login, logout, me
│   │   │   ├── sales/route.js    # GET/POST/PUT/DELETE transactions
│   │   │   ├── products/
│   │   │   │   ├── route.js      # GET/POST/PUT/DELETE fuel products
│   │   │   │   └── stock/route.js # PUT — PO Engine (refill tank)
│   │   │   ├── customers/route.js
│   │   │   ├── suppliers/route.js
│   │   │   ├── repayments/route.js        # Customer debt payments (FIFO)
│   │   │   ├── supplier-payments/route.js # Supplier debt payments (FIFO)
│   │   │   ├── purchase-orders/route.js   # GET purchase orders
│   │   │   ├── expenses/route.js
│   │   │   ├── staff/route.js
│   │   │   └── admin/route.js
│   ├── views/                    # SPA view components (NOT Next.js pages)
│   │   ├── DashBoard.jsx         # Main dashboard with stats
│   │   ├── Prices.jsx            # Fuel product cards + refill via PO Engine
│   │   ├── Loans.jsx             # Unpaid/partial transactions
│   │   ├── Delivered.jsx         # Fully paid transactions
│   │   ├── Customers.jsx         # Customer management + debt
│   │   ├── Suppliers.jsx         # Supplier management + debt (Phase 5)
│   │   ├── BusinessInfo.jsx      # Business profile
│   │   └── Login.jsx             # Login form
│   ├── Components/               # Reusable UI components
│   │   ├── FilterSidebar.jsx     # Right sidebar navigation
│   │   ├── Header.jsx            # Top header with user dropdown
│   │   ├── AddSaleModal.jsx      # New sale form
│   │   ├── AlterLoanModal.jsx    # Edit loan payment
│   │   ├── FuelModals.jsx        # Add/Renew/Refill fuel modals
│   │   ├── PayDebtModal.jsx      # Customer debt payment
│   │   ├── CustomerLedgerModal.jsx # Customer transaction history
│   │   ├── SupplierModals.jsx    # Add/Pay/Ledger supplier modals (Phase 5)
│   │   ├── Receipt.jsx           # Print receipt component
│   │   ├── TransactionDetailsModal.jsx
│   │   ├── ThemeToggle.jsx       # Dark/Light mode switch
│   │   ├── ClientProvider.jsx    # Redux Provider wrapper
│   │   └── shared/               # Grid/card sub-components
│   │       ├── CustomerGrid.jsx
│   │       ├── SupplierGrid.jsx
│   │       ├── PricesGrid.jsx
│   │       ├── PricesHeader.jsx
│   │       ├── LoanGrid.jsx
│   │       ├── LoanStatsCards.jsx
│   │       ├── LoanFilterBar.jsx
│   │       ├── AddCustomerModal.jsx
│   │       ├── DeliveredFilterBar.jsx
│   │       └── DeliveredGrid.jsx
│   ├── store/                    # Redux state
│   │   ├── store.js              # Redux store config
│   │   ├── dataSlice.js          # ALL business data state
│   │   ├── authSlice.js          # Auth state (user object)
│   │   └── uiSlice.js            # UI state (currentPage, isSidebarOpen, filter)
│   ├── lib/                      # Backend utilities (server-only)
│   │   ├── prisma.js             # Prisma client singleton
│   │   ├── auth.js               # getSession(), createSession(), encrypt/decrypt with jose
│   │   └── audit.js              # logAction() — audit trail
│   └── utils/
│       └── helper.js             # Shared utils (normalizePaymentStatus, toLatinDigits, etc.)
```

---

## 🗄️ DATABASE MODELS (Prisma)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| **Business** | Multi-tenant root | `id`, `name`, `plan` |
| **User** | Staff accounts | `businessId`, `email`, `passwordHash`, `role` |
| **FuelProduct** | Fuel types in inventory | `fuelType`, `brand`, `unit`, `unitPriceIqd`, `unitCostIqd`, `currentStock` |
| **Customer** | Buyers | `name`, `phone`, `balanceIqd` (running debt owed TO us) |
| **Transaction** | Individual sale records | `customerId`, `fuelProductId`, `quantity`, `unitPrice`, `unitCost`, `totalAmount`, `paidAmount`, `paymentStatus` |
| **Repayment** | Customer debt payments | `customerId`, `amount`, `note`, `dateUnix` |
| **Supplier** | Fuel vendors (refineries) | `name`, `phone`, `balanceIqd` (running debt WE owe) |
| **PurchaseOrder** | Fuel purchase receipts | `supplierId`, `fuelProductId`, `quantity`, `unitCost`, `totalCost`, `paidAmount`, `paymentStatus` |
| **SupplierPayment** | Cash payouts to suppliers | `supplierId`, `amount`, `note`, `dateUnix` |
| **Expense** | Business expenses | `category`, `amount`, `description` |
| **AuditLog** | Security trail | `action`, `entityType`, `entityId`, `details` |

### Critical Financial Rules:
- `Customer.balanceIqd` = money customers owe the business (Accounts Receivable)
- `Supplier.balanceIqd` = money the business owes to suppliers (Accounts Payable)
- Both are updated ATOMICALLY inside `prisma.$transaction()` blocks
- Payment status enum: `"not_paid"`, `"partial"`, `"full_paid"`
- All financial writes MUST be inside `$transaction` blocks

---

## 🔌 API PATTERNS

Every API Route Handler follows this pattern:
```javascript
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/auth";
import { logAction } from "../../../lib/audit";

export async function GET(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  
  // Always filter by businessId for multi-tenancy
  const data = await prisma.modelName.findMany({
    where: { businessId: session.businessId },
  });
  
  // Always convert Decimal/BigInt to Number/String before JSON response
  return NextResponse.json({ data: safeData }, { status: 200 });
}
```

### ⚠️ CRITICAL: Decimal & BigInt Safety
Prisma returns `Decimal` and `BigInt` types that CANNOT be serialized to JSON directly.
- `Decimal` → always wrap with `Number(value)` before returning
- `BigInt` → always convert to `value.toString()` before returning
- If you forget this, the API will crash with a serialization error!

### Auth Pattern:
- `getSession()` reads the `session` cookie, decrypts the JWT using `jose`, returns `{ id, businessId, role }`.
- Session is created at login via `createSession(user)` which issues a 24h HTTP-only cookie.
- The JWT payload contains: `id` (userId), `businessId`, `role`.

---

## 🔄 REDUX STATE SHAPE (`dataSlice.js`)

```javascript
{
  transactions: [],      // Mapped sale records (UI format with legacy field names)
  customers: [],         // { id, name, phone, balance }
  prices: [],            // { id, product, brand, unit, unitPriceIQD, unitCostIQD, currentStock }
  repayments: [],        // Customer debt payments
  suppliers: [],         // { id, name, phone, balanceIqd }
  purchaseOrders: [],    // Fuel purchase records 
  supplierPayments: [],  // Supplier debt payments
}
```

### Available Reducers (exported from dataSlice.js):
- `setInitialData` — hydrates everything on page load from API
- `addTransaction` / `updateTransaction`
- `addCustomer` / `deleteCustomer` / `updateCustomerDetails`
- `addRepayment` — customer debt payment
- `updatePrices` — fuel product list replacement
- `addSupplier` / `updateSupplier`
- `addPurchaseOrder` / `updatePurchaseOrder`
- `addSupplierPayment`

### Transaction field mapping (DB → Redux):
The dashboard `page.jsx` maps Prisma fields to legacy UI field names:
- `tx.totalAmount` → `total`
- `tx.paidAmount` → `paid`
- `tx.quantity` → `qty`
- `tx.unitPrice` → `price`
- `tx.fuelType` → `fuel`
- `tx.customer.name` → `customer`

---

## ✅ COMPLETED PHASES

### Phase 1: Core POS Engine
- Sale creation with real-time stock deduction (atomic)
- Multi-unit support (لیتر / بەرمیل with 159L per barrel conversion)
- Customer debt tracking (Accounts Receivable)
- Dashboard with daily stats (sales count, revenue, profit, debt)

### Phase 2: SaaS Migration  
- Migrated from localStorage to PostgreSQL + Prisma
- JWT cookie-based authentication via `jose` library
- Multi-tenant data isolation (`businessId` on every query)
- Supabase deployment

### Phase 3: Financial Integrity
- Atomic `prisma.$transaction()` blocks for all money operations
- `normalizePaymentStatus()` for consistent status calculation
- AuditLog for owner transparency
- Profit calculation: `(unitPrice - unitCost) × quantity`

### Phase 4: Accounts Receivable (Customer Debt)
- `Repayment` model for tracking customer payments
- Smart FIFO payment allocation across unpaid transactions via `POST /api/repayments`
- `CustomerLedgerModal` — full debt history timeline (sales + repayments merged)
- `PayDebtModal` — bulk customer debt payment UI
- Bug fix: `PUT /api/sales` (Loan page payments) now also creates Repayment records

### Phase 5: Accounts Payable (Supplier Debt)
- `Supplier`, `PurchaseOrder`, `SupplierPayment` models
- PO Engine: `PUT /api/products/stock` — atomic (stock increment + PO creation + supplier debt update)
- `RefillModal` in `FuelModals.jsx` upgraded to capture Supplier, Cost/L, and Upfront Payment
- `Suppliers.jsx` page with card grid, live debt display
- `SupplierModals.jsx`: `AddSupplierModal`, `PaySupplierModal`, `SupplierLedgerModal`
- Smart FIFO supplier payment allocation via `POST /api/supplier-payments`
- Navigation link added in `Header.jsx` dropdown menu

---

## ⚠️ KNOWN ISSUES & PATTERNS TO WATCH

1. **paymentStatus Sync:** Always use `normalizePaymentStatus(status, paid, total)` from `utils/helper.js` — never trust raw DB status alone. The source of truth is the math: `paid >= total → full_paid`, `paid > 0 → partial`, else `not_paid`.

2. **Customer Debt Display:** `Customers.jsx` computes real debt by summing `(totalAmount - paidAmount)` across all transactions for that customer. It does NOT rely solely on `Customer.balanceIqd`.

3. **RTL Layout:** Everything is `dir="rtl"`. Search icons go to the LEFT, text aligns RIGHT. The sidebar is on the RIGHT side of the screen.

4. **SPA Routing:** The app is a single-page app inside `dashboard/page.jsx`. Navigation is done via Redux `dispatch(setPage("pageName"))`, NOT via Next.js file-based routing. Valid page names: `dashboard`, `prices`, `loans`, `delivered`, `customers`, `suppliers`, `businessInfo`.

5. **FilterSidebar:** Shows customer names as filter tabs on `loans` and `delivered` pages only. The active filter is stored in `uiSlice.filter`.

6. **Theme:** Dark/Light toggle via `ThemeToggle.jsx`. Theme stored in `localStorage("theme")`. The `.dark` class on `<html>` toggles CSS variables.

7. **Barrel Conversion:** When `unit === "بەرمیل"`, the backend multiplies quantity × 159 for stock deduction and cost calculation. This happens in `POST /api/sales`.

---

## 🚀 FUTURE PHASES (Not Yet Built)

### Phase 6: Reports & Printing
- Daily/Weekly/Monthly profit reports
- Printable receipt improvements
- Supplier statement PDF generation
- Financial summary dashboard enhancements

### Phase 7: Multi-User & Permissions
- Cashier role with restricted access
- Manager role with partial access
- Activity log per user
- Shift management

### Phase 8: Advanced Features
- Low stock alerts & notifications
- Price history tracking
- Customer credit limits enforcement
- Data export (Excel/CSV)

---

## 🛠️ DEVELOPMENT COMMANDS

```bash
# Start dev server
npm run dev

# Push schema changes to database (no migration files, direct sync)
npx prisma db push

# Generate Prisma client after schema changes
npx prisma generate

# View database in browser
npx prisma studio

# Reset database (DANGER: deletes all data)
npx prisma db push --force-reset
```

---

## 📌 RULES FOR ANY AI WORKING ON THIS PROJECT

1. **NEVER modify the database schema without running `npx prisma db push` afterward.**
2. **ALWAYS use `prisma.$transaction()` for any operation that touches money (balanceIqd, paidAmount, totalAmount, etc.).**
3. **ALWAYS convert Decimal to `Number()` and BigInt to `.toString()` before JSON responses.**
4. **ALWAYS filter by `businessId: session.businessId` in every database query for multi-tenancy.**
5. **NEVER delete transaction records — they are permanent financial records for accounting.**
6. **UI text is in Kurdish (Soranî). Keep all user-facing strings in Kurdish.**
7. **Test thoroughly before marking anything as complete. The user will catch bugs.**
8. **Use the Tailwind design tokens (`bg-surface`, `text-text-main`, `border-border`, `btn-primary`) — NOT raw colors like `bg-gray-800` or `bg-zinc-900`.**
9. **Every payment/debt operation must be atomic. If stock changes, debt changes, and a PO is created — all three must be in the same `$transaction` block.**
10. **The SPA router lives in `dashboard/page.jsx`. To add a new page: (a) create a view in `src/views/`, (b) import it in `dashboard/page.jsx`, (c) add a `{currentPage === "name" && <View />}` line, (d) add navigation in `FilterSidebar.jsx` or `Header.jsx`.**
