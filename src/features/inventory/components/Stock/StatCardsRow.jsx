/**
 * StatCardsRow
 * Reusable summary-stats strip used across Inventory sub-pages (Stock, GRN).
 * Renders a row of individually bordered, gap-separated stat cards that match
 * the catalog page design â€” each card has an icon box in the top-right corner.
 *
 * Props:
 *  cards   Array<{
 *    label    : string          â€“ card heading  (e.g. "Total SKUs")
 *    value    : string|number   â€“ large primary metric
 *    sub      : string          â€“ smaller supporting line (optional)
 *    subClass : string          â€“ extra className for coloured sub text (optional)
 *    icon     : ReactNode       â€“ icon element for the top-right icon box (optional)
 *    iconClass: string          â€“ extra className for icon box background (optional)
 *  }>
 *
 * Usage:
 *  import StatCardsRow from "../components/StatCardsRow";
 *
 *  <StatCardsRow cards={[
 *    { label: "Total SKUs",    value: 1284, sub: "Across 3 warehouses" },
 *    { label: "In Stock",      value: 1062, sub: "82.7% of catalog" },
 *    { label: "Low Stock",     value: 146,  sub: "Below reorder level", subClass: styles.subWarn },
 *    { label: "Out of Stock",  value: 75,   sub: "Needs restock",       subClass: styles.subDanger },
 *    { label: "Stock Value",   value: "â‚¹1.86Cr", sub: "At cost price" },
 *  ]} />
 */

import styles from "../../inventory.Inventory.module.css";
import { StatsCard, StatsGrid } from "../../../../shared/design-system";

export default function StatCardsRow({ cards = [] }) {
  return (
    <section className={styles.statsRow} aria-label="Summary statistics">
      <StatsGrid columns={5} gap="md" className={styles.inventoryStatsGrid}>
        {cards.map((card, i) => (
          <StatsCard
            key={i}
            label={card.label}
            value={card.value}
            subtext={card.sub}
            subType={
              card.subClass?.includes("subWarn")
                ? "warning"
                : card.subClass?.includes("subDanger")
                ? "danger"
                : "neutral"
            }
            icon={card.icon}
            className={`${styles.statCard} tiles`}
          />
        ))}
      </StatsGrid>
    </section>
  );
}