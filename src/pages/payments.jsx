import { useState, useMemo } from "react";
import styles from "../css/pages/Payments.module.css";
import {
  Button,
  FilterTabs,
  FilterToolbar,
  Pagination,
  SearchInput,
} from "../shared/design-system";
import SettlementSummary from "../components/SettlementSummary";
import PaymentsTable from "../components/PaymentsTable";
import { TRANSACTIONS } from "../services/paymentsMocks";
import { downloadCsv, parseCurrency } from "../shared/utils/exportCsv";

function exportPaymentsCsv(rows) {
  downloadCsv(
    "payments-export.csv",
    ["Transaction ID", "Order ID", "Channel", "Amount", "Status", "Date"],
    rows.map((t) => [t.id, t.orderId, t.channel, t.amount, t.status, t.date])
  );
}

export default function Payments() {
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
        <section className={styles.headerSection}>
          <h1 className={styles.pageTitle}>Payments</h1>
          <p className={styles.pageSubtitle}>
            Settlements and transactions across all marketplaces
          </p>
        </section>

        <SettlementSummary />

        <FilterToolbar
          className={styles.controlsBar}
          left={
            <FilterTabs
              size="md"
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
            <>
              <SearchInput
                size="md"
                placeholder="Search TXN ID, order ID or channel"
                aria-label="Search transactions"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                onClear={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className={styles.paymentsSearch}
              />
              <Button
                variant="secondary"
                size="md"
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
            </>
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
          footerContent={
            sortedTransactions.length > 0 ? (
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
              />
            ) : null
          }
        />
      </div>
    </div>
  );
}
