import { useState, useMemo } from "react";
import styles from "./Orders.module.css";
import {
  PageHeader,
  StatsGrid,
  StatsCard,
  FilterTabs,
  SearchInput,
  FilterToolbar,
  Pagination,
  Button,
} from "../../shared/design-system";
import { INITIAL_ORDERS } from "./ordersMocks";
import OrdersTable from "./OrdersTable";
import OrderDrawer from "./OrderDrawer";
import { downloadCsv, parseCurrency } from "../../shared/utils/exportCsv";

function exportOrdersCsv(rows) {
  downloadCsv(
    "orders-export.csv",
    ["Order ID", "Customer", "Channel", "Items", "Amount", "Priority", "Status", "SLA"],
    rows.map((o) => [
      o.id,
      o.customer?.name || "",
      o.channel,
      o.itemsSummary,
      o.amount,
      o.priority,
      o.status,
      o.sla,
    ])
  );
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const counts = useMemo(() => {
    return {
      all: INITIAL_ORDERS.length,
      processing: INITIAL_ORDERS.filter((o) => o.status === "Processing").length,
      readyToShip: INITIAL_ORDERS.filter((o) => o.status === "Ready to ship").length,
      shipped: INITIAL_ORDERS.filter((o) => o.status === "Shipped").length,
      delivered: INITIAL_ORDERS.filter((o) => o.status === "Delivered").length,
      needsAttention: INITIAL_ORDERS.filter((o) => o.sla === "Needs attention").length,
    };
  }, []);

  const orderTabs = useMemo(
    () => [
      { id: "All", label: "All", count: counts.all },
      { id: "Processing", label: "Processing", count: counts.processing },
      { id: "Ready to ship", label: "Ready to ship", count: counts.readyToShip },
      { id: "Shipped", label: "Shipped", count: counts.shipped },
      { id: "Delivered", label: "Delivered", count: counts.delivered },
    ],
    [counts]
  );

  const filteredOrders = useMemo(() => {
    return INITIAL_ORDERS.filter((order) => {
      if (activeTab === "Processing" && order.status !== "Processing") return false;
      if (activeTab === "Ready to ship" && order.status !== "Ready to ship") return false;
      if (activeTab === "Shipped" && order.status !== "Shipped") return false;
      if (activeTab === "Delivered" && order.status !== "Delivered") return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = order.id.toLowerCase().includes(query);
        const matchesCustomer = order.customer.name.toLowerCase().includes(query);
        const matchesSummary = order.itemsSummary.toLowerCase().includes(query);
        const matchesChannel = order.channel.toLowerCase().includes(query);
        const matchesSku = order.items.some(
          (item) =>
            item.sku.toLowerCase().includes(query) ||
            item.name.toLowerCase().includes(query)
        );
        return matchesId || matchesCustomer || matchesSummary || matchesChannel || matchesSku;
      }

      return true;
    });
  }, [activeTab, searchQuery]);

  const sortedOrders = useMemo(() => {
    if (!sortColumn) return filteredOrders;
    return [...filteredOrders].sort((a, b) => {
      let cmp = 0;
      if (sortColumn === "amount") {
        cmp = parseCurrency(a.amount) - parseCurrency(b.amount);
      } else {
        cmp = String(a[sortColumn] ?? "").localeCompare(String(b[sortColumn] ?? ""));
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [filteredOrders, sortColumn, sortDirection]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedOrders.slice(start, start + rowsPerPage);
  }, [sortedOrders, currentPage, rowsPerPage]);

  const handleSort = (colKey, nextDirection) => {
    setSortColumn(colKey);
    setSortDirection(nextDirection);
    setCurrentPage(1);
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = (checked, visibleRows) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleRows.forEach((row) => {
        if (checked) next.add(row.id);
        else next.delete(row.id);
      });
      return next;
    });
  };

  const handleRowClick = (order) => {
    if (selectedOrder?.id === order.id) {
      setSelectedOrder(null);
    } else {
      setSelectedOrder(order);
    }
  };

  const closeDrawer = () => {
    setSelectedOrder(null);
  };

  return (
    <div className={styles.ordersContainer}>
      <PageHeader
        title="Orders"
        subtitle={`${counts.all} orders across all connected marketplaces`}
      />

      <StatsGrid columns={5}>
        <StatsCard
          label="Total orders"
          value={counts.all}
          subtext="All stages"
          subType="neutral"
        />
        <StatsCard
          label="Processing"
          value={counts.processing}
          subtext="Needs action"
          subType="warning"
        />
        <StatsCard
          label="Shipped"
          value={counts.shipped}
          subtext="In transit"
          subType="neutral"
        />
        <StatsCard
          label="Delivered"
          value={counts.delivered}
          subtext="Eligible for returns"
          subType="success"
        />
        <StatsCard
          label="Needs attention"
          value={counts.needsAttention}
          subtext="Stock mismatch"
          subType="danger"
        />
      </StatsGrid>

      <FilterToolbar
        className={styles.controlsBar}
        left={
          <FilterTabs
            size="sm"
            tabs={orderTabs}
            activeTab={activeTab}
            onChange={(tab) => {
              setActiveTab(tab);
              setCurrentPage(1);
            }}
            variant="pill"
            activeColor="primary"
          />
        }
        right={
          <div className={styles.toolbarRight}>
            <SearchInput
              size="sm"
              placeholder="Search order ID, customer or SKU"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              onClear={() => {
                setSearchQuery("");
                setCurrentPage(1);
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              className={styles.exportBtn}
              onClick={() => exportOrdersCsv(sortedOrders)}
              leftIcon={
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              }
            >
              Export
            </Button>
          </div>
        }
      />

      <div className={styles.mainSplit}>
        <div className={styles.tableColumn}>
          <OrdersTable
            orders={paginatedOrders}
            selectedOrder={selectedOrder}
            selectedIds={selectedIds}
            onToggleRow={handleToggleRow}
            onToggleSelectAll={handleToggleSelectAll}
            onClearSelection={() => setSelectedIds(new Set())}
            onExportSelected={() =>
              exportOrdersCsv(sortedOrders.filter((o) => selectedIds.has(o.id)))
            }
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={handleSort}
            onRowClick={handleRowClick}
          />
          <Pagination
            currentPage={currentPage}
            totalCount={sortedOrders.length}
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
        <OrderDrawer order={selectedOrder} onClose={closeDrawer} />
      </div>
    </div>
  );
}
