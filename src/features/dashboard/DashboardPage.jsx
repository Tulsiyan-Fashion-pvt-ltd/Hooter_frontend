import { useState, useEffect, useCallback, useContext } from "react";
import styles from "./Dashboard.module.css";
import clsx from "clsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, FilterTabs, StatsGrid, StatsCard, StatusBadge } from "../../shared/design-system";
import { toastContext } from "../../app/providers/toastContext";
import {
  getMarketplacePerformance,
  getRecentOrders,
  getInventoryAlerts,
  getTopProducts,
  getRecentActivity,
} from "./dashboardService";
import { installShopifyStore } from "../integrations/platformService";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  CalendarIcon,
  ChevronDownIcon,
  RefreshIcon,
  ExportIcon,
  PlusIcon,
} from "./DashboardIcons";

import {
  OVERVIEW_TABS,
  MOCK_KPI_BY_TAB,
  REVENUE_TREND_DATA,
  FULFILLMENT_FUNNEL_DATA,
  MARKETPLACE_DATA,
  RECENT_ORDERS,
  INVENTORY_ALERTS,
  TOP_PRODUCTS,
  ACTIVITY_FEED,
  severityColor,
  mpStatusColor,
} from "./dashboardMocks";

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const showToast = useContext(toastContext);

  const [activeOverviewTab, setActiveOverviewTab] = useState(0);
  const [kpiData, setKpiData] = useState(() => MOCK_KPI_BY_TAB[0]);
  const [revenueTrend] = useState(REVENUE_TREND_DATA);
  const [fulfillmentFunnel] = useState(FULFILLMENT_FUNNEL_DATA);

  const [marketplaceData, setMarketplaceData] = useState(MARKETPLACE_DATA);
  const [recentOrders, setRecentOrders] = useState(RECENT_ORDERS);
  const [inventoryAlerts, setInventoryAlerts] = useState(INVENTORY_ALERTS);
  const [topProducts, setTopProducts] = useState(TOP_PRODUCTS);
  const [activityFeed, setActivityFeed] = useState(ACTIVITY_FEED);

  useEffect(() => {
    const params = Object.fromEntries(searchParams);
    if (!params.code || !params.shop || !params.state) return;

    async function sendShopifyRedirect() {
      try {
        const res = await installShopifyStore(params);
        const data = res.data || {};

        if (!res.ok) {
          window.alert("Couldn't fetch the Shopify shop name");
          setSearchParams({}, { replace: true });
          navigate("/", { replace: true });
          return;
        }

        setSearchParams({}, { replace: true });
        if (data.redirect) {
          window.location.href = data.redirect;
          return;
        }
        navigate("/", { replace: true });
      } catch (error) {
        console.error("Shopify OAuth request failed:", error);
        setSearchParams({}, { replace: true });
        navigate("/", { replace: true });
      }
    }

    sendShopifyRedirect();
  }, [searchParams, setSearchParams, navigate]);

  const fetchDashboardData = useCallback(async () => {
    const tabKpi = MOCK_KPI_BY_TAB[activeOverviewTab] || MOCK_KPI_BY_TAB[0];
    setKpiData(tabKpi);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const options = { signal: controller.signal };

    try {
      const [mpResult, ordResult, invResult, topResult, actResult] = await Promise.allSettled([
        getMarketplacePerformance(options),
        getRecentOrders(options),
        getInventoryAlerts(options),
        getTopProducts(options),
        getRecentActivity(options),
      ]);

      if (mpResult.status === "fulfilled" && mpResult.value?.ok && mpResult.value.data) {
        setMarketplaceData(mpResult.value.data);
      }
      if (ordResult.status === "fulfilled" && ordResult.value?.ok && ordResult.value.data) {
        setRecentOrders(ordResult.value.data);
      }
      if (invResult.status === "fulfilled" && invResult.value?.ok && invResult.value.data) {
        setInventoryAlerts(invResult.value.data);
      }
      if (topResult.status === "fulfilled" && topResult.value?.ok && topResult.value.data) {
        setTopProducts(topResult.value.data);
      }
      if (actResult.status === "fulfilled" && actResult.value?.ok && actResult.value.data) {
        setActivityFeed(actResult.value.data);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }, [activeOverviewTab]);

  useEffect(() => {
    fetchDashboardData();
  }, [activeOverviewTab, fetchDashboardData]);

  const kpiCards = [
    { id: "revenue", label: "Revenue", ...kpiData.revenue },
    { id: "orders", label: "Orders", ...kpiData.orders },
    { id: "avgOrderValue", label: "Avg. order value", ...kpiData.avgOrderValue },
    { id: "conversionRate", label: "Conversion rate", ...kpiData.conversionRate },
    { id: "activeListings", label: "Active listings", ...kpiData.activeListings },
    { id: "returnRate", label: "Return rate", ...kpiData.returnRate },
  ];

  const maxFunnel = fulfillmentFunnel[0]?.value || 3842;

  return (
    <main className={styles.pageContent}>
      <div className={styles.pageContainer}>

        <div className={styles.tabStrip}>
          <FilterTabs
            variant="underline"
            tabs={OVERVIEW_TABS.map((tab, idx) => ({ id: String(idx), label: tab }))}
            activeTab={String(activeOverviewTab)}
            onChange={(id) => setActiveOverviewTab(Number(id))}
          />
        </div>

        <div className={styles.filterBar}>
          <div className={styles.filterGroup}>
            <Button variant="outline" size="sm" id="btn-date-range" leftIcon={<CalendarIcon />}>
              Last 30 days
            </Button>

            <Button variant="outline" size="sm" id="btn-marketplaces" rightIcon={<ChevronDownIcon />}>
              All marketplaces (7)
            </Button>

            <Button variant="outline" size="sm" id="btn-warehouses" rightIcon={<ChevronDownIcon />}>
              All warehouses
            </Button>
          </div>

          <div className={styles.actionGroup}>
            <Button
              id="btn-refresh"
              variant="outline"
              size="sm"
              className={styles.actionBtnOutline}
              leftIcon={<RefreshIcon />}
              onClick={async () => {
                await fetchDashboardData();
                showToast("Dashboard refreshed", "green");
              }}
              title="Refresh dashboard data"
            >
              Refresh
            </Button>

            <Button
              id="btn-export"
              variant="outline"
              size="sm"
              className={styles.actionBtnOutline}
              leftIcon={<ExportIcon />}
              title="Export report"
            >
              Export
            </Button>

            <Button
              id="btn-create-report"
              variant="primary"
              size="sm"
              className={styles.actionBtnPrimary}
              leftIcon={<PlusIcon />}
              title="Create a new report"
            >
              Create report
            </Button>
          </div>
        </div>

        <StatsGrid columns={6} gap="sm">
          {kpiCards.map((card) => {
            const isPositiveTrend = card.change >= 0;
            const absChange = Math.abs(card.change);
            const trendStr = card.unit === ""
              ? `${absChange}`
              : `${absChange}${card.unit}`;

            const isPositiveColor = card.isNegative ? !isPositiveTrend : isPositiveTrend;

            return (
              <StatsCard
                key={card.id}
                id={`kpi-${card.id}`}
                label={card.label}
                value={card.value}
                trend={{
                  value: trendStr,
                  direction: isPositiveTrend ? "up" : "down",
                  isPositive: isPositiveColor,
                }}
              />
            );
          })}
        </StatsGrid>

        <div className={styles.analyticsRow}>
          <div className={clsx(styles.card, styles.trendPanel)}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>Revenue trend</h3>
                <p className={styles.cardSubtitle}>Across all connected marketplaces</p>
              </div>
              <button type="button" className={styles.linkAction}>View details</button>
            </div>

            <div className={styles.trendChartWrap}>
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart
                  data={revenueTrend}
                  margin={{ top: 12, right: 12, bottom: 0, left: 12 }}
                >
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.16} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="week"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                    formatter={(val) => [`₹${(val / 100000).toFixed(1)}L`, "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#revenueGrad)"
                    dot={false}
                    activeDot={{ r: 4, stroke: "#2563eb", strokeWidth: 2, fill: "#ffffff" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={clsx(styles.card, styles.funnelPanel)}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Fulfillment funnel</h3>
              <button type="button" className={styles.linkAction}>View details</button>
            </div>

            <div className={styles.funnelList}>
              {fulfillmentFunnel.map((stage) => {
                const pct = Math.round((stage.value / maxFunnel) * 100);
                return (
                  <div key={stage.label} className={styles.funnelRow}>
                    <span className={styles.funnelLabel}>{stage.label}</span>
                    <div className={styles.funnelBarTrack}>
                      <div
                        className={styles.funnelBarFill}
                        style={{
                          width: `${pct}%`,
                          background: stage.isReturn ? "#dc2626" : "#2563eb",
                        }}
                      />
                    </div>
                    <span className={styles.funnelCount}>
                      {stage.value.toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className={clsx(styles.card, styles.mpCard)}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Marketplace performance</h3>
              <p className={styles.cardSubtitle}>Last 30 days</p>
            </div>
            <button type="button" className={styles.linkAction} onClick={() => navigate("/integrations")}>
              View all channels
            </button>
          </div>

          <div className={styles.mpGrid}>
            {marketplaceData.map((mp) => {
              const isPos = mp.growth >= 0;
              const growthColor = isPos ? "#16a34a" : "#dc2626";
              const growthText = `${isPos ? "+" : ""}${mp.growth}%`;

              return (
                <div key={mp.name} className={styles.mpRow}>
                  <div className={styles.mpName}>
                    <span className={styles.mpDot} style={{ background: mp.colour }} />
                    <span>{mp.name}</span>
                  </div>
                  <span className={styles.mpCell}>{mp.orders.toLocaleString("en-IN")}</span>
                  <span className={styles.mpCell}>{mp.revenue}</span>
                  <span className={styles.mpCell}>{mp.rate}</span>
                  <span className={styles.mpGrowth} style={{ color: growthColor }}>
                    {growthText}
                  </span>
                  <span className={styles.mpStatus} style={{ color: mpStatusColor(mp.status) }}>
                    {mp.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.twoColRow}>
          <div className={clsx(styles.card, styles.columnCard)}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Recent orders</h3>
              <button type="button" className={styles.linkAction} onClick={() => navigate("/orders")}>
                View all orders
              </button>
            </div>

            <div className={styles.ordersHead}>
              <span>ORDER</span>
              <span>CUSTOMER</span>
              <span>CHANNEL</span>
              <span>AMOUNT</span>
              <span>STATUS</span>
            </div>

            <div className={styles.ordersList}>
              {recentOrders.map((ord) => (
                <div key={ord.id} className={styles.ordersRow}>
                  <span className={styles.ordersId}>{ord.id}</span>
                  <span className={styles.ordersCustomer}>{ord.customer}</span>
                  <div className={styles.ordersChannel}>
                    <span className={styles.mpDot} style={{ background: ord.channelColor || "#64748b" }} />
                    <span>{ord.channel}</span>
                  </div>
                  <span className={styles.ordersAmount}>{ord.amount}</span>
                  <div>
                    <StatusBadge status={ord.status} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={clsx(styles.card, styles.columnCard)}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Inventory alerts</h3>
              <button type="button" className={styles.linkAction} onClick={() => navigate("/inventory")}>
                Manage stock
              </button>
            </div>

            <div className={styles.alertsList}>
              {inventoryAlerts.map((item) => (
                <div key={item.name} className={styles.alertRow}>
                  <div className={styles.alertLeft}>
                    <div className={styles.alertThumb} style={{ background: item.thumbBg || "#e2e8f0" }} />
                    <div>
                      <div className={styles.alertTitle}>{item.name}</div>
                      <div className={styles.alertSub}>{item.detail}</div>
                    </div>
                  </div>
                  <span className={styles.alertSeverity} style={{ color: severityColor(item.severity) }}>
                    {item.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.twoColRow}>
          <div className={clsx(styles.card, styles.columnCard)}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Top products</h3>
              <button type="button" className={styles.linkAction} onClick={() => navigate("/catalog")}>
                View catalog
              </button>
            </div>

            <div className={styles.topProductsList}>
              {topProducts.map((p) => (
                <div key={p.name} className={styles.topProductRow}>
                  <div className={styles.topProductThumb} style={{ background: p.thumbBg || "#1e293b" }} />
                  <span className={styles.topProductName}>{p.name}</span>
                  <span className={styles.topProductSold}>{p.sold}</span>
                  <span
                    className={styles.topProductStock}
                    style={p.stock < 5 ? { color: "#dc2626", fontWeight: 600 } : {}}
                  >
                    {p.stock}
                  </span>
                  <span className={styles.topProductPrice}>{p.price}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={clsx(styles.card, styles.columnCard)}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Activity</h3>
            </div>

            <div className={styles.activityList}>
              {activityFeed.map((item, idx) => (
                <div key={idx} className={styles.activityItem}>
                  <span className={styles.activityDot} style={{ background: item.colour || "#2563eb" }} />
                  <div className={styles.activityBody}>
                    <div className={styles.activityText}>{item.text}</div>
                    <div className={styles.activityTime}>{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
