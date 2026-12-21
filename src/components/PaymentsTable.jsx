import { useMemo } from "react";
import styles from "../css/pages/Payments.module.css";
import {
  Button,
  DataTable,
  EmptyState,
  StatusBadge,
} from "../shared/design-system";
import { TRANSACTIONS } from "../services/paymentsMocks";

export default function PaymentsTable({
  transactions = TRANSACTIONS,
  selectedTxn,
  selectedIds = new Set(),
  onToggleRow,
  onToggleSelectAll,
  onClearSelection,
  onExportSelected,
  sortColumn,
  sortDirection,
  onSort,
  onSelectTxn,
  footerContent,
}) {
  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "TRANSACTION",
        sortable: true,
        className: styles.tdTxn,
        headerClassName: styles.thTxn,
        render: (_val, txn) => <span className={styles.txnId}>{txn.id}</span>,
      },
      {
        key: "orderId",
        header: "ORDER",
        className: styles.tdOrder,
        headerClassName: styles.thOrder,
        render: (_val, txn) => (
          <span className={styles.orderId}>{txn.orderId}</span>
        ),
      },
      {
        key: "channel",
        header: "CHANNEL",
        className: styles.tdChannel,
        headerClassName: styles.thChannel,
        render: (_val, txn) => (
          <div className={styles.channelCell}>
            <span
              className={styles.channelDot}
              style={{ background: txn.channelColor }}
            />
            <span className={styles.channelName}>{txn.channel}</span>
          </div>
        ),
      },
      {
        key: "amount",
        header: "AMOUNT",
        sortable: true,
        className: styles.tdAmount,
        headerClassName: styles.thAmount,
        render: (_val, txn) => (
          <span className={styles.amountText}>{txn.amount}</span>
        ),
      },
      {
        key: "status",
        header: "STATUS",
        sortable: true,
        className: styles.tdStatus,
        headerClassName: styles.thStatus,
        render: (_val, txn) => <StatusBadge status={txn.status} size="sm" />,
      },
      {
        key: "date",
        header: "DATE",
        sortable: true,
        className: styles.tdDate,
        headerClassName: styles.thDate,
        render: (_val, txn) => (
          <span className={styles.dateText}>{txn.date}</span>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={transactions}
      rowKey="id"
      selectable
      selectedRowKeys={selectedIds}
      onSelectRow={(id) => onToggleRow?.(id)}
      onSelectAll={(checked, visibleRows) => onToggleSelectAll?.(checked, visibleRows)}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={onSort}
      rowClassName={(row) => (selectedTxn === row.id ? styles.activeRow : "")}
      selectionBanner={
        selectedIds.size > 0 ? (
          <div className={styles.selectionBar} role="status" aria-live="polite">
            <span className={styles.selectionText}>
              {selectedIds.size} transaction{selectedIds.size !== 1 ? "s" : ""} selected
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
      onRowClick={(txn) => onSelectTxn?.(txn.id)}
      emptyContent={
        <EmptyState
          size="compact"
          title="No transactions found"
          description="Try clearing your filters or search keywords."
        />
      }
      footerContent={footerContent}
    />
  );
}
