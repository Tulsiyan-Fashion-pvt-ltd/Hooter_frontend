# Hooter Frontend — Design System Standards

**Canonical Source of Truth:**
- Palette, Spacing, Borders, Shadows, Breakpoints, Z-Index: `src/shared/design-system/tokens/tokens.css`
- Typography Scale: `src/shared/design-system/tokens/typography.css`
- Central Component Barrel: `src/shared/design-system/index.js`

---

## 1. Color System

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary | `--color-primary-600` | `#2563eb` | Primary CTAs, active links, active tabs |
| Primary Hover / Active | `--color-primary-700` / `-800` | `#1d4ed8` / `#1e40af` | Hover and pressed CTA states |
| Primary Subtle | `--color-primary-50` | `#eff6ff` | Selected rows, icon badge backgrounds |
| Page Background | `--surface-page` | `#f8fafc` | Application shell background canvas |
| Card Surface | `--surface-card` | `#ffffff` | Cards, tables, inputs, modals |
| Elevated Surface | `--surface-elevated` | `#ffffff` | Popovers, dropdowns, floating overlays |
| Table Header Surface | `--surface-table-header` | `#fafbfd` | Sticky data table header bar |
| Subtle Surface | `--surface-subtle` | `#f1f5f9` | Secondary pills, inactive count badges |
| Hover Surface | `--surface-hover` | `#f8fafc` | Table row and list item hover |
| Border Subtle / Default | `--border-subtle` / `--border-default` | `#f1f5f9` / `#e2e8f0` | Dividers, card outlines, table rows |
| Border Input / Strong | `--border-input` / `--border-strong` | `#cbd5e1` / `#94a3b8` | Form fields and hover borders |
| Text Primary | `--text-primary` | `#0f172a` | Headings, table numbers, primary labels |
| Text Secondary | `--text-secondary` | `#334155` | Body text, cell content |
| Text Muted / Light | `--text-muted` / `--text-light` | `#64748b` / `#94a3b8` | Subtitles, metadata, placeholders |
| Success | `--color-success-bg` / `-border` / `-text` / `-solid` | `#f0fdf4` / `#bbf7d0` / `#15803d` / `#16a34a` | Delivered, Completed, Settled, Active |
| Warning | `--color-warning-bg` / `-border` / `-text` / `-solid` | `#fffbeb` / `#fde68a` / `#b45309` / `#d97706` | Pending, Processing, Low Stock |
| Danger | `--color-danger-bg` / `-border` / `-text` / `-solid` | `#fef2f2` / `#fecaca` / `#b91c1c` / `#dc2626` | Failed, Cancelled, Out of Stock, Breached |
| Info | `--color-info-bg` / `-border` / `-text` / `-solid` | `#eff6ff` / `#bfdbfe` / `#1d4ed8` / `#2563eb` | Shipped, In Transit, Prepaid |
| Purple / Special | `--color-purple-bg` / `-border` / `-text` / `-solid` | `#f5f3ff` / `#ddd6fe` / `#6d28d9` / `#7c3aed` | RTO Delivered, secondary categories |

---

## 2. Typography Scale

- **Sans**: `--font-family-sans` (`'inter', -apple-system, BlinkMacSystemFont, ...`)
- **Heading**: `--font-family-heading` (`'inter-semi-bold', 'inter', ...`)
- **Monospace**: `--font-family-mono`
- **Page Title**: `--font-size-2xl` (`24px`), `--font-weight-bold`/`--font-weight-semibold` (`700`/`600`), `--letter-spacing-tight`
- **Section Heading**: `--font-size-lg` (`18px`), `--font-weight-semibold`
- **Card Heading**: `--font-size-md` (`14px`) to `--font-size-base` (`15px`), `--font-weight-semibold`
- **Body / Table Cell**: `--font-size-sm` (`13.5px`), `--line-height-normal` (`1.5`)
- **Form Labels / Small Text**: `--font-size-xs` (`12px`), `--font-weight-medium` (`500`)
- **Table Headers / Metadata**: `--font-size-2xs` (`10.5px`)–`--font-size-xs` (`12px`), uppercase, `--letter-spacing-wide` (`0.05em`)

---

## 3. Spacing, Borders, Shadows & Focus

- **Spacing Grid**: 4px base (`--space-1`: 4px, `--space-2`: 8px, `--space-3`: 12px, `--space-4`: 16px, `--space-5`: 20px, `--space-6`: 24px, `--space-8`: 32px, `--space-12`: 48px)
- **Radii**: `--radius-xs` (4px), `--radius-sm` (6px), `--radius-md` (8px), `--radius-lg` (12px), `--radius-xl` (16px), `--radius-2xl` (20px), `--radius-full` (9999px)
- **Elevation**:
  - Cards: `--shadow-card` & `--shadow-card-hover`
  - Tables/Containers: `--shadow-sm`
  - Modals: `--shadow-xl`
  - Drawers: `--shadow-drawer`
  - Popovers/Toasts: `--shadow-popover`
- **Focus Rings**: `--focus-ring` (`0 0 0 3px rgba(37, 99, 235, 0.2)`) and `--focus-ring-danger` (`0 0 0 3px rgba(220, 38, 38, 0.2)`)

---

## 4. Layout Metrics & Responsive Breakpoints

- Header height: `--layout-header-height` (`60px`)
- Sidebar width: `--layout-sidebar-width` (`240px`) / collapsed (`76px`)
- Page padding: `--layout-page-padding-y` (`20px`) vertical, `--layout-page-gutter` (`24px`, `32px` at `>= 1440px`) horizontal
- Standard Breakpoints:
  - Small mobile: `520px` / `640px` (`--breakpoint-sm`)
  - Tablet: `768px` / `840px` (`--breakpoint-md`)
  - Small Desktop: `1024px` (`--breakpoint-lg`)
  - Standard Desktop: `1280px` (`--breakpoint-xl`)
  - Large Desktop: `1440px` (`--breakpoint-2xl`)
