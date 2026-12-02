# Hooter — Brand & Marketplace Operations Frontend

A React 19 single-page application for multi-channel brand onboarding, catalog management, warehouse inventory/inward/GRN workflows, order tracking, shipping, payments, and marketplace integrations.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 (`react` `^19.2.0`) |
| Build Tool | Vite 7 (`vite` `^7.2.4`) |
| State Management | Redux Toolkit (`@reduxjs/toolkit` `^2.12.0`) + React-Redux |
| Routing | React Router v7 (`react-router-dom` `^7.12.0`, lazy route chunks) |
| Charts | Recharts (`^3.7.0`, split into `vendor-charts` chunk) |
| Styling | CSS Modules + CSS custom property tokens |
| Testing | Node built-in test runner (`node --test tests/*.test.js`) |
| Auth & Security | HTTP-only session cookies + automatic CSRF refresh/retry |

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create or update `.env` in the repository root:

```env
VITE_BASEAPI=https://your-api-url.com
```

### 3. Available scripts

```bash
npm run dev      # Start Vite development server
npm run build    # Build production bundle into dist/
npm run preview  # Preview dist/ locally
npm run lint     # Run ESLint across the repository
npm test         # Run unit tests (node --test tests/*.test.js)
```

> **Development Design System Showcase:** While running `npm run dev`, visit `/dev/design-system` to inspect all 20 shared design-system components and tokens. The showcase route is gated behind `import.meta.env.DEV` and excluded from `dist/`.

---

## Project Structure

```text
src/
├── app/
│   ├── layout/             # AppShell, Header, Sidebar
│   └── providers/          # AppProviders, ToastProvider, SpinnerProvider
├── features/
│   ├── auth/               # Login, Signup, Protect & PreventAuth route guards
│   ├── brand/              # Brand registration & multi-brand selection
│   ├── catalog/            # Product listing, ProductDetails, Add/Bulk/Edit catalog
│   ├── dashboard/          # Overview KPIs, sales charts, alerts & recent orders
│   ├── integrations/       # Marketplace OAuth connections & Flipkart callback handler
│   ├── inventory/          # Stock, Inward, InwardEntryPage & GRN management
│   ├── orders/             # Orders table, filters, CSV export & slide-over OrderDrawer
│   ├── payments/           # Settlement summary, transactions table & CSV export
│   └── shipping/           # Shipments table, courier status & filters
├── shared/
│   ├── api/                # apiConfig.js, apiClient.js, apiErrors.js, csrfManager.js
│   ├── design-system/      # tokens/, 20 reusable components/, statusUtils.js, index.js
│   └── utils/              # exportCsv.js, validation.js
├── store/
│   ├── store.js            # Redux store (auth, brand, csrf slices)
│   └── slices/             # authSlice.js, brandSlice.js, csrfSlice.js
├── assets/                 # Fonts and SVG/PNG icons
├── App.jsx                 # Lazy route definitions & layout/guard composition
└── main.jsx                # React root bootstrap
tests/                      # Unit tests for CSRF recovery and design system status mapping
docs/                       # DEVELOPER_GUIDE.md and DESIGN_SYSTEM_STANDARDS.md
app.py                      # Optional Quart static server serving dist/
```

---

## Documentation

- [Developer Guide](file:///d:/Hooter_frontend/docs/DEVELOPER_GUIDE.md) — Architecture, routing/guards, Redux slices, API/CSRF client, feature status, and completed UI/codebase work.
- [Design System Standards](file:///d:/Hooter_frontend/docs/DESIGN_SYSTEM_STANDARDS.md) — Canonical colors, typography, spacing, shadows, focus rings, and responsive breakpoints.
