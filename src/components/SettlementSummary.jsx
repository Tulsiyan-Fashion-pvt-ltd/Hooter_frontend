import styles from "../css/pages/Payments.module.css";
import { METRIC_CARDS } from "../services/paymentsMocks";

function getSubClass(subType) {
  if (subType === "warning") return styles.subOrange;
  if (subType === "success") return styles.subGreen;
  if (subType === "danger") return styles.subRed;
  return styles.subMuted;
}

export default function SettlementSummary() {
  return (
    <section className={styles.kpiGrid} aria-label="Payment summary metrics">
      {METRIC_CARDS.map((card) => (
        <div key={card.label} className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>{card.label}</p>
          <p className={styles.kpiValue}>{card.value}</p>
          <p className={`${styles.kpiSub} ${getSubClass(card.subType)}`}>{card.sub}</p>
        </div>
      ))}
    </section>
  );
}
