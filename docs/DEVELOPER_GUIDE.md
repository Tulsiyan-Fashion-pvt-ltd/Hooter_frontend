# Hooter Frontend — Developer Guide

This document is the single onboarding reference explaining how the Hooter frontend is structured, how data and authentication flow, and what architectural and UI work is in place.

---

## 1. Architecture Overview

The application follows a **feature-sliced modular layout**:

- **`src/app/`**: Application shell (`AppShell.jsx`, `Header.jsx`, `Sidebar.jsx`) and global context providers (`AppProviders.jsx`, `ToastProvider.jsx`, `SpinnerProvider.jsx`).
- **`src/features/`**: Vertical business modules (`auth`, `brand`, `dashboard`, `catalog`, `inventory`, `orders`, `payments`, `shipping`, `integrations`). Each feature encapsulates its pages, subcomponents, hooks, API service modules, and CSS Modules.
- **`src/shared/`**: Domain-agnostic infrastructure:
  - `api/`: Centralized HTTP client (`apiClient.js`), configuration (`apiConfig.js`), error classes (`apiErrors.js`), and single-flight CSRF token manager (`csrfManager.js`).
  - `design-system/`: Design tokens (`tokens/tokens.css`, `tokens/typography.css`), `statusUtils.js`, barrel exports (`index.js`), and 20 reusable primitives (`Button`, `Input`, `Select`, `SearchInput`, `Badge`, `Card`, `DataTable`, `Drawer`, `EmptyState`, `FilterTabs`, `FilterToolbar`, `LoadingState`, `Modal`, `PageHeader`, `Pagination`, `Spinner`, `StatsCard`, `StatsGrid`, `StatusBadge`, `Toast`).
  - `utils/`: Shared helpers (`exportCsv.js`, `validation.js`).
- **`src/store/`**: Redux Toolkit store configured with `auth`, `brand`, and `csrf` slices.

---

## 2. Routing, Auth & Brand Connection Flow

Routes are declared in [src/App.jsx](file:///d:/Hooter_frontend/src/App.jsx) using `React.lazy()` + `<Suspense fallback={<Spinner />}>`. Trailing slashes (except `/`) are normalized automatically.

1. **Public Auth Routes (`/login`, `/signup`)**: Wrapped in `<PreventAuth>` so signed-in users are redirected back into the app.
2. **Protected Routes**: Wrapped in `<Protect>`, which verifies session cookies via `GET /users/session` and redirects unauthenticated users to `/login`.
3. **Standalone Protected Pages**:
   - `/brand/register` — Brand onboarding (`RegisterBrandPage`)
   - `/select-brand` — Multi-brand picker (`SelectBrandPage`)
   - `/inventory/inward/entry` — Dedicated inward consignment workflow (`InwardEntryPage`)
4. **Main Dashboard Shell (`AppShell`)**: Wraps `/`, `/catalog/*`, `/inventory/*`, `/orders/*`, `/shipping/*`, `/payments/*`, `/integrations`, `/settings/integrations`, and `/platforms/flipkart/auth/callback`. On mount (when `brand.connection === 'unknown'`), `AppShell` fetches the CSRF token and checks `connectBrand()`:
   - Connected &rarr; renders `<Sidebar />`, `<Header />`, and `<Outlet />`.
   - Not connected & `brands === null` &rarr; redirects to `/brand/register`.
   - Multiple brands & none active &rarr; redirects to `/select-brand`.
5. **Dev Showcase Route (`/dev/design-system`)**: Lazy-loaded only when `import.meta.env.DEV` is `true`, allowing Vite to tree-shake `DesignSystemShowcase` completely out of production builds.

---

## 3. API Client & CSRF Protection

All new and refactored API calls use `src/shared/api/apiClient.js`:

- Reads `API_CONFIG.BASE_URL` from `import.meta.env.VITE_BASEAPI` with `credentials: 'include'` (HTTP-only session cookies) and a `30000ms` default timeout.
- State-mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) attach `X-CSRF-Token` sourced via `csrfManager`.
- If a mutating request fails with a CSRF `403`, `apiClient` executes a **single-flight deduplicated token refresh** (concurrent requests share one refresh call) and retries the original request once. Permission `403` responses are not retried.
- Look at `tests/csrfRecovery.test.js` for the automated test coverage of these scenarios.

---

## 4. Feature Modules & Data Sources

| Module | Routes | Backend Status | Notes |
| :--- | :--- | :--- | :--- |
| **Auth & Brand** | `/login`, `/signup`, `/brand/register`, `/select-brand` | Live API | Session auth + Redux `auth` / `brand` state |
| **Catalog** | `/catalog`, `/catalog/product`, `/catalog/add-catalog`, `/catalog/add-bulk-catalog`, `/catalog/edit` | Live API | Single & bulk CSV catalog management, product detail tabs |
| **Inventory** | `/inventory/stock`, `/inventory/inward`, `/inventory/grn`, `/inventory/inward/entry` | Stock & Inward APIs (+ fallbacks), GRN mock | Multi-tab inventory, stock distribution modal, barcode/draft inward |
| **Integrations** | `/integrations`, `/settings/integrations`, `/platforms/flipkart/auth/callback` | Live API | Marketplace OAuth connections |
| **Dashboard** | `/` | Mock dataset (`dashboardMocks.js`) | KPI summary, Recharts charts, marketplace health & recent orders |
| **Orders** | `/orders`, `/orders/active-orders`, `/orders/all-orders` | Mock dataset (`ordersMocks.js`) | Filter tabs, search, sorting, checkboxes, CSV export, pagination & `OrderDrawer` |
| **Payments** | `/payments`, `/payments/transactions` | Mock dataset (`paymentsMocks.js`) | Settlement cards, filter tabs, search, sorting, checkboxes, CSV export & pagination |
| **Shipping** | `/shipping`, `/shipping/all-shipments` | Mock dataset (`shippingMocks.js`) | Courier KPI cards, underline & pill filters, `DataTable` & shared `Pagination` |

---

## 5. Summary of Architecture & UI Work Completed

1. **Feature Modularization & Shared Infrastructure**:
   - Reorganized legacy `pages/` / `components/` / `services/` layout into `app/`, `features/`, and `shared/`.
   - Centralized API requests (`apiClient.js`), normalized errors (`apiErrors.js`), and single-flight CSRF recovery (`csrfManager.js` bridged to `csrfSlice.js`).
   - Added Vite `manualChunks` splitting (`vendor-react`, `vendor-redux`, `vendor-charts`) alongside route-level `React.lazy()` code splitting.
2. **Design System Unification & Table Parity**:
   - Standardized tokens (`tokens.css` & `typography.css`) and all 20 primitives under `src/shared/design-system/` (including unifying the duplicate `Spinner` into `Spinner.jsx` + re-exporting from `LoadingState.jsx`, and fixing `Badge` tone/variant support).
   - Unified `Orders`, `Payments`, `Shipping`, `Catalog`, `Inventory`, `Dashboard`, and `Integrations` onto shared `PageHeader`, `StatsGrid`/`StatsCard`, `FilterToolbar`/`FilterTabs`, `SearchInput`, `StatusBadge`, `DataTable`, `LoadingState`, `EmptyState`, and `Pagination`.
   - Aligned `DataTable` and `Orders`/`Payments`/`Shipping` pages with `Catalog` and `Inventory` visual standards (card radius/border, `#f8fafc` 12px uppercase headers, 14px cells, checkboxes with selection banners, sorting, CSV export, and shared `Pagination`).
3. **Dead Code & Clutter Cleanup**:
   - Removed unused status helpers (`getStatusConfig`, `getStatusStyle`, `orderStatusConfig`), redundant CSS rules, Vite starter styles, unused image assets, and legacy documentation files.

---

## 6. Verification & Deployment Notes

- Run unit tests: `npm test` (`node --test tests/*.test.js`)
- Run linter: `npm run lint` (`eslint .`)
- Build production assets: `npm run build` (outputs to `dist/`). An optional Quart static wrapper in [app.py](file:///d:/Hooter_frontend/app.py) serves `dist/` for single-origin deployments.
- For UI tokens, palette, spacing, and component conventions, refer to [DESIGN_SYSTEM_STANDARDS.md](file:///d:/Hooter_frontend/docs/DESIGN_SYSTEM_STANDARDS.md).
