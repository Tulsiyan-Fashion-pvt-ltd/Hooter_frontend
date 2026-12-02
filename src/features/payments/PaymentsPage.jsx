import { useState, useMemo } from "react";
import styles from "./Payments.module.css";
import {
  PageHeader,
  FilterToolbar,
  FilterTabs,
  SearchInput,
  Pagination,
  Button,
} from "../../shared/design-system";
import SettlementSummary from "./SettlementSummary";
import PaymentsTable from "./PaymentsTable";
import { TRANSACTIONS } from "./paymentsMocks";
import { downloadCsv, parseCurrency } from "../../shared/utils/exportCsv";

function exportPaymentsCsv(rows) {
  downloadCsv(
    "payments-export.csv",
    ["Transaction ID", "Order ID", "Channel", "Amount", "Status", "Date"],
    rows.map((t) => [t.id, t.orderId, t.channel, t.amount, t.status, t.date])
  );
}

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const tabs = useMemo(
    () => [
      { id: "All", label: "All", count: TRANSACTIONS.length },
      {
        id: "Settled",
        label: "Settled",
        count: TRANSACTIONS.filter((t) => t.status === "Settled").length,
      },
      {
        id: "COD pending",
        label: "COD pending",
        count: TRANSACTIONS.filter((t) => t.status === "COD pending").length,
      },
    ],
    []
  );

  const filteredTransactions = useMemo(() => {
    return TRANSACTIONS.filter((txn) => {
      if (activeTab !== "All" && txn.status !== activeTab) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          txn.id.toLowerCase().includes(q) ||
          txn.orderId.toLowerCase().includes(q) ||
          txn.channel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeTab, searchQuery]);

  const sortedTransactions = useMemo(() => {
    if (!sortColumn) return filteredTransactions;
    return [...filteredTransactions].sort((a, b) => {
      let cmp = 0;
      if (sortColumn === "amount") {
        cmp = parseCurrency(a.amount) - parseCurrency(b.amount);
      } else {
        cmp = String(a[sortColumn] ?? "").localeCompare(String(b[sortColumn] ?? ""));
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [filteredTransactions, sortColumn, sortDirection]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedTransactions.slice(start, start + rowsPerPage);
  }, [sortedTransactions, currentPage, rowsPerPage]);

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

  return (
    <div className={styles.pageRoot}>
      <div className={styles.container}>
        <PageHeader
          title="Payments"
          subtitle="Settlements and transactions across all marketplaces"
        />

        <SettlementSummary />

        <FilterToolbar
          className={styles.controlsBar}
          left={
            <FilterTabs
              size="sm"
              variant="pill"
              activeColor="primary"
              tabs={tabs}
              activeTab={activeTab}
              onChange={(tab) => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
            />
          }
          right={
            <div className={styles.toolbarRight}>
              <SearchInput
                size="sm"
                placeholder="Search TXN ID, order ID or channel"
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
                onClick={() => exportPaymentsCsv(sortedTransactions)}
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

        <PaymentsTable
          transactions={paginatedTransactions}
          selectedTxn={selectedTxn}
          selectedIds={selectedIds}
          onToggleRow={handleToggleRow}
          onToggleSelectAll={handleToggleSelectAll}
          onClearSelection={() => setSelectedIds(new Set())}
          onExportSelected={() =>
            exportPaymentsCsv(sortedTransactions.filter((t) => selectedIds.has(t.id)))
          }
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          onSelectTxn={setSelectedTxn}
        />

        <Pagination
          currentPage={currentPage}
          totalCount={sortedTransactions.length}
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
