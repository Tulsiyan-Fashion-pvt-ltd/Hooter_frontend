import { useLocation, useNavigate } from "react-router-dom";
import styles from "../css/pages/inventory.Inventory.module.css";
import { FilterTabs } from "../shared/design-system";
import GrnInventory from "./grnInventory";

/* ─── Tab configuration ──────────────────────────────────────────────────── */
const TABS = [
  { id: "inventory", label: "Inventory", to: "/inventory/stocks", aliases: ["/inventory/stock"] },
  { id: "inward", label: "Inward", to: "/inventory/consignments", aliases: ["/inventory/inward"] },
  { id: "grn", label: "GRN", to: "/inventory/grn", aliases: [] },
];

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function InventoryTab({ tab }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const matchedTab = TABS.find(
    (t) => pathname.startsWith(t.to) || t.aliases.some((a) => pathname.startsWith(a))
  )?.id;
  const activeTab = matchedTab || tab || "inventory";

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
      {activeTab === "grn" && <GrnInventory />}
    </div>
  );
}