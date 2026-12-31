
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./inventory.Inventory.module.css";
import { PageHeader, FilterTabs, Button } from "../../shared/design-system";
import StockInventory from "./components/Stock/StockInventory";
import InwardInventory from "./components/Inward/InwardInventory";
import GrnInventory from "./components/GrnInventory";

const TABS = [
  { id: "inventory", label: "Inventory", to: "/inventory/stock" },
  { id: "inward", label: "Inward", to: "/inventory/inward" },
  { id: "grn", label: "GRN", to: "/inventory/grn" },
];

export default function InventoryPage({ tab }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(tab ?? "inventory");
  const currentTab = tab ?? activeTab;

  const handleTabChange = (nextTabId) => {
    setActiveTab(nextTabId);
    const target = TABS.find((t) => t.id === nextTabId);
    if (target) {
      navigate(target.to);
    }
  };

  return (
    <div className={styles.pageRoot}>
      <div className={styles.pageHeaderBanner}>
        <PageHeader
          title="Inventory"
          subtitle="Welcome back, Sarah. Here's a snapshot of your Inventory activity across all marketplaces."
          actions={
            <div className={styles.pageHeaderActions}>
              <Button variant="secondary" size="md" leftIcon={<span>+</span>}>
                Add stock entry
              </Button>
              <Button
                variant="primary"
                size="md"
                leftIcon={
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                }
              >
                Adjust stock in bulk
              </Button>
            </div>
          }
          tabs={
            <FilterTabs
              variant="underline"
              tabs={TABS.map(({ id, label }) => ({ id, label }))}
              activeTab={currentTab}
              onChange={handleTabChange}
            />
          }
        />
      </div>

      <main className={styles.tabContent}>
        {currentTab === "inventory" && <StockInventory />}
        {currentTab === "inward" && <InwardInventory />}
        {currentTab === "grn" && <GrnInventory />}
      </main>
    </div>
  );
}
