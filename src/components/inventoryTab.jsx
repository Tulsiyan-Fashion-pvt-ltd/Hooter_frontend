import { useLocation, useNavigate } from "react-router-dom";
import styles from "../css/pages/inventory.Inventory.module.css";
import { FilterTabs } from "../shared/design-system";

/* ─── Tab configuration ──────────────────────────────────────────────────── */
const TABS = [
  { id: "inventory", label: "Inventory", to: "/inventory/stock" },
  { id: "inward", label: "Inward", to: "/inventory/inward" },
  { id: "grn", label: "GRN", to: "/inventory/grn" },
];

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function InventoryTab() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activeTab =
    TABS.find((t) => pathname.startsWith(t.to))?.id || "inventory";

  const handleTabChange = (tabId) => {
    const target = TABS.find((t) => t.id === tabId);
    if (target) {
      navigate(target.to);
    }
  };

  return (
    <div className={styles.pageRoot}>
      {/* ── Tab Strip ───────────────────────────────────────────────────── */}
      <FilterTabs
        variant="underline"
        tabs={TABS.map(({ id, label }) => ({ id, label }))}
        activeTab={activeTab}
        onChange={handleTabChange}
        className={styles.tabStrip}
      />
    </div>
  );
}