import { useState, useMemo } from "react";
import styles from "./Shipping.module.css";
import clsx from "clsx";
import {
  PageHeader,
  SearchInput,
  StatsGrid,
  StatsCard,
  FilterTabs,
  Button,
  FilterToolbar,
  Pagination,
} from "../../shared/design-system";
import {
  TOP_PILLS,
  METRIC_CARDS,
  TABS,
  MOCK_SHIPMENTS,
} from "./shippingMocks";
import ShipmentsTable from "./ShipmentsTable";

export default function ShippingPage() {
  const [activePill, setActivePill] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [viewMode, setViewMode] = useState("list");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredShipments = useMemo(() => {
    let list = MOCK_SHIPMENTS;

    if (activeTab === "in_transit") {
      list = list.filter((s) => s.status === "In Transit");
    } else if (activeTab === "out_for_delivery") {
      list = list.filter((s) => s.status === "Out for Delivery");
    } else if (activeTab === "delivered") {
      list = list.filter((s) => s.status === "Delivered");
    } else if (activeTab === "on_hold") {
      list = list.filter((s) => s.status === "On Hold");
    } else if (activeTab === "delayed") {
      list = list.filter((s) => s.status === "Delayed");
    } else if (activeTab === "exceptions") {
      list = list.filter((s) => s.status === "Exception");
    } else if (activeTab === "rto") {
      list = list.filter((s) => s.status.includes("RTO"));
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.orderId.toLowerCase().includes(q) ||
          s.awb.toLowerCase().includes(q) ||
          s.customer.name.toLowerCase().includes(q) ||
          s.channel.name.toLowerCase().includes(q) ||
          s.channel.courier.toLowerCase().includes(q) ||
          s.location.hub.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeTab, search]);

  const paginatedShipments = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredShipments.slice(start, start + rowsPerPage);
  }, [filteredShipments, currentPage, rowsPerPage]);

  const allSelected =
    paginatedShipments.length > 0 &&
    paginatedShipments.every((s) => selectedIds.has(s.id));

  function toggleSelectAll() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        paginatedShipments.forEach((s) => next.delete(s.id));
      } else {
        paginatedShipments.forEach((s) => next.add(s.id));
      }
      return next;
    });
  }

  function toggleRow(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className={styles.pageRoot}>
      <div className={styles.container}>
        <PageHeader
          title="Shipments"
          subtitle="12,842 shipments across all connected couriers & marketplaces"
          meta="Updated 2 minutes ago"
        />

        <div className={styles.pillsRow}>
          {TOP_PILLS.map((pill) => {
            const isActive = activePill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                className={clsx(
                  styles.pillBtn,
                  pill.type === "primary" && (isActive ? styles.pillPrimaryActive : styles.pillPrimary),
                  pill.type === "warning" && styles.pillWarning,
                  pill.type === "neutral" && styles.pillNeutral
                )}
                onClick={() => setActivePill(pill.id)}
              >
                <span>{pill.label}</span>
                <span className={styles.pillCount}>{pill.count}</span>
              </button>
            );
          })}
        </div>

        <StatsGrid columns={6}>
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

        <div className={styles.tabsStrip}>
          <FilterTabs
            variant="underline"
            tabs={TABS}
            activeTab={activeTab}
            onChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
          />
        </div>

        <FilterToolbar
          className={styles.toolbar}
          left={
            <div className={styles.toolbarLeft}>
            <SearchInput
              size="sm"
              placeholder="Order / AWB / customer / phone / SKU"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              onClear={() => {
                setSearch("");
                setCurrentPage(1);
              }}
            />

            <button type="button" className={styles.filterBtn}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Last 30 Days</span>
              <span className={styles.caret}>▾</span>
            </button>

            <button type="button" className={styles.filterBtn}>
              <span className={styles.channelDot} />
              <span>Channel</span>
              <span className={styles.caret}>▾</span>
            </button>

            <button type="button" className={styles.filterBtn}>
              <span className={styles.courierDot} />
              <span>Courier</span>
              <span className={styles.caret}>▾</span>
            </button>

            <button type="button" className={styles.filterBtn}>
              <span className={styles.paymentIcon}>💳</span>
              <span>COD / Prepaid</span>
              <span className={styles.caret}>▾</span>
            </button>

            <button type="button" className={styles.filterBtn}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span>Advanced Filters</span>
              <span className={styles.badgeDark}>5</span>
            </button>
            </div>
          }
          right={
            <div className={styles.toolbarRight}>
            <div className={styles.viewToggleGroup}>
              <button
                type="button"
                className={clsx(styles.viewBtn, viewMode === "list" && styles.viewBtnActive)}
                onClick={() => setViewMode("list")}
                title="List View"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
              <button
                type="button"
                className={clsx(styles.viewBtn, viewMode === "kanban" && styles.viewBtnActive)}
                onClick={() => setViewMode("kanban")}
                title="Kanban View"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="3" width="7" height="18" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="18" rx="1"></rect>
                </svg>
              </button>
              <button
                type="button"
                className={clsx(styles.viewBtn, viewMode === "chart" && styles.viewBtnActive)}
                onClick={() => setViewMode("chart")}
                title="Analytics View"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="20" x2="18" y2="10"></line>
                  <line x1="12" y1="20" x2="12" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              }
            >
              Export
            </Button>

            <Button
              variant="primary"
              size="sm"
              leftIcon={
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              }
            >
              Columns
            </Button>
            </div>
          }
        />

        <ShipmentsTable
          shipments={paginatedShipments}
          selectedIds={selectedIds}
          onToggleSelectAll={toggleSelectAll}
          onToggleRow={toggleRow}
        />

        <Pagination
          currentPage={currentPage}
          totalCount={filteredShipments.length}
          pageSize={rowsPerPage}
          pageSizeOptions={[10, 15, 20, 50]}
          onPageChange={(p) => setCurrentPage(p)}
          onPageSizeChange={(newSize) => {
            setRowsPerPage(newSize);
            setCurrentPage(1);
          }}
          showTotal={true}
          showPageSizeSelector={true}
        />
      </div>
    </div>
  );
}
