import React, { useMemo } from "react";
import styles from "./Orders.module.css";
import { DataTable, StatusBadge, Badge, EmptyState, Button } from "../../shared/design-system";

export default function OrdersTable({
  orders,
  selectedOrder,
  selectedIds = new Set(),
  onToggleRow,
  onToggleSelectAll,
  onClearSelection,
  onExportSelected,
  sortColumn,
  sortDirection,
  onSort,
  onRowClick,
}) {
  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "Order",
        sortable: true,
        render: (_val, order) => (
          <span className={styles.orderId}>{order.id}</span>
        ),
      },
      {
        key: "customer",
        header: "Customer",
        render: (_val, order) => (
          <div className={styles.customerWrapper}>
            <div
              className={styles.avatar}
              style={{ backgroundColor: order.customer.bg }}
            >
              {order.customer.initials}
            </div>
            <span className={styles.customerName}>{order.customer.name}</span>
          </div>
        ),
      },
      {
        key: "channel",
        header: "Channel",
        render: (_val, order) => (
          <div className={styles.channelWrapper}>
            <span
              className={styles.channelDot}
              style={{ backgroundColor: order.channelColor }}
            />
            <span>{order.channel}</span>
          </div>
        ),
      },
      {
        key: "itemsSummary",
        header: "Items",
        render: (_val, order) => (
          <div className={styles.itemsText} title={order.itemsSummary}>
            {order.itemsSummary}
          </div>
        ),
      },
      {
        key: "amount",
        header: "Amount",
        sortable: true,
        render: (_val, order) => (
          <span className={styles.amountText}>{order.amount}</span>
        ),
      },
      {
        key: "priority",
        header: "Priority",
        render: (_val, order) => (
          <Badge
            variant={order.priority === "Express" ? "warning" : "neutral"}
            size="sm"
          >
            {order.priority}
          </Badge>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (_val, order) => <StatusBadge status={order.status} size="sm" />,
      },
      {
        key: "sla",
        header: "SLA",
        render: (_val, order) => (
          <StatusBadge
            status={order.sla}
            variant={order.sla === "On track" ? "success" : "danger"}
            size="sm"
          />
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={orders}
      rowKey="id"
      selectable
      selectedRowKeys={selectedIds}
      onSelectRow={(id) => onToggleRow?.(id)}
      onSelectAll={(checked, visibleRows) => onToggleSelectAll?.(checked, visibleRows)}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={onSort}
      className={styles.tableCard}
      rowClassName={(row) =>
        selectedOrder?.id === row.id ? styles.activeRow : ""
      }
      selectionBanner={
        selectedIds.size > 0 ? (
          <div className={styles.selectionBar} role="status" aria-live="polite">
            <span className={styles.selectionText}>
              {selectedIds.size} order{selectedIds.size !== 1 ? "s" : ""} selected
            </span>
            <div className={styles.selectionActions}>
              <Button variant="secondary" size="sm" onClick={onExportSelected}>
                Export selected
              </Button>
              <Button variant="ghost" size="sm" onClick={onClearSelection}>
                Clear selection
              </Button>
            </div>
          </div>
        ) : null
      }
      onRowClick={(order) => onRowClick && onRowClick(order)}
      emptyContent={
        <EmptyState
          size="compact"
          title="No orders found"
          description="Try clearing your filters or search keywords."
        />
      }
    />
  );
}
