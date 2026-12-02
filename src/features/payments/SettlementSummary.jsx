import React from "react";
import { StatsGrid, StatsCard } from "../../shared/design-system";
import { METRIC_CARDS } from "./paymentsMocks";

export default function SettlementSummary() {
  return (
    <StatsGrid columns={5}>
      {METRIC_CARDS.map((card) => (
        <StatsCard
          key={card.label}
          label={card.label}
          value={card.value}
          subtext={card.sub}
          subType={card.subType || "neutral"}
        />
      ))}
    </StatsGrid>
  );
}
