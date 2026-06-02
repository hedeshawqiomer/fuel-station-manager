# Fuel POS Project State (Single Source of Truth)

Last updated: 2026-05-11

## Purpose

This document is the authoritative, current state of the Fuel POS project. Use it as the primary reference for architecture, feature status, and next work.

## Stack and Runtime

- Next.js 14 App Router (SPA shell in src/app/dashboard/page.jsx)
- Prisma 6 + PostgreSQL (Supabase)
- React 18 + Redux Toolkit
- Tailwind CSS with design tokens in src/app/globals.css
- JWT auth via jose, stored in HTTP-only cookies

## System Architecture (High Level)

- Next.js App Router hosts a single-page app (dashboard shell)
- API routes under src/app/api provide CRUD and ledger operations
- Redux store is hydrated on initial load from API data

## Phase Status

- Phase 1-2 (Foundation): Complete
- Phase 3 (Universal Inventory Engine): Complete
- Phase 4 (Customer Debt Ledger): Complete
- Phase 5 (Supplier + Purchase Ledger): Partial (see gaps)

## Core Business Rules (Enforced)

- Inventory is tracked in liters as the canonical unit
- Sales with barrel unit are converted to liters for stock updates
- All money operations run inside prisma.$transaction
- Decimal/BigInt values are converted before JSON responses
- Multi-tenant isolation via businessId on every query

## Implemented Features (Verified)

- Sales engine with atomic stock decrement and debt accumulator
- Repayment ledger with FIFO allocation across unpaid transactions
- Supplier ledger with FIFO allocation across unpaid purchase orders
- Supplier management UI and ledger modals
- Purchase order creation via stock refill endpoint

## Known Gaps and Partial Areas

- Purchase Orders API is read-only (GET only). No POST/PUT/DELETE yet.
- No dedicated Purchase Orders view file in src/views
- Concurrency hardening for stock validation needs atomic guard
- README and legacy improvement guide require alignment

## Data Models (Active)

- Business, User, FuelProduct, Customer, Transaction
- Repayment (customer payments)
- Supplier, PurchaseOrder, SupplierPayment
- Expense, AuditLog

## Key API Endpoints

- /api/sales (GET/POST/PUT/DELETE)
- /api/products (GET/POST/PUT/DELETE)
- /api/products/stock (PUT) # Purchase order + stock refill
- /api/customers (GET/POST/DELETE)
- /api/repayments (GET/POST)
- /api/suppliers (GET/POST)
- /api/purchase-orders (GET)
- /api/supplier-payments (GET/POST)
- /api/auth/login, /api/auth/me, /api/auth/logout

## Next Priority Work

1. Add full purchase-order write endpoints (POST/PUT/DELETE)
2. Add Purchase Orders view and wire into dashboard navigation
3. Add atomic stock validation to prevent oversell under concurrency
4. Align README and legacy docs to this state
