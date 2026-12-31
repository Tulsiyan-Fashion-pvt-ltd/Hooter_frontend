import { useState, useMemo, useContext } from "react";
import styles from "../css/pages/Returns.module.css";
import {
  Button,
  DataTable,
  EmptyState,
  FilterTabs,
  FilterToolbar,
  Pagination,
  SearchInput,
  StatusBadge,
} from "../shared/design-system";
import { downloadCsv, parseCurrency } from "../shared/utils/exportCsv";
import { INITIAL_RETURNS } from "../services/returnsMocks";
import { toastContext } from "../appContext";

const STATUS_VARIANT_MAP = {
  Requested: "warning",
  Approved: "info",
  "In transit": "warning",
  Refunded: "success",
  Rejected: "danger",
};

const TYPE_VARIANT_MAP = {
  "Customer Return": "neutral",
  RTO: "purple",
  Exchange: "info",
};

export default function Returns() {
  const showToast = useContext(toastContext);
  const [returnsList, setReturnsList] = useState(INITIAL_RETURNS);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReturnId, setSelectedReturnId] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const selectedReturn = useMemo(
    () => returnsList.find((r) => r.id === selectedReturnId) || null,
    [returnsList, selectedReturnId]
  );

  const counts = useMemo(() => {
    return {
      all: returnsList.length,
      requested: returnsList.filter((r) => r.status === "Requested").length,
      approved: returnsList.filter((r) => r.status === "Approved").length,
      inTransit: returnsList.filter((r) => r.status === "In transit").length,
      refunded: returnsList.filter((r) => r.status === "Refunded").length,
      rejected: returnsList.filter((r) => r.status === "Rejected").length,
    };
  }, [returnsList]);

  const filterTabs = useMemo(
    () => [
      { id: "All", label: "All", count: counts.all },
      { id: "Requested", label: "Requested", count: counts.requested },
      { id: "Approved", label: "Approved", count: counts.approved },
      { id: "In transit", label: "In transit", count: counts.inTransit },
      { id: "Refunded", label: "Refunded", count: counts.refunded },
      { id: "Rejected", label: "Rejected", count: counts.rejected },
    ],
    [counts]
  );

  const filteredReturns = useMemo(() => {
    return returnsList.filter((ret) => {
      if (activeTab !== "All" && ret.status !== activeTab) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesId = ret.id.toLowerCase().includes(q);
        const matchesOrder = ret.orderId.toLowerCase().includes(q);
        const matchesCustomer = ret.customer.name.toLowerCase().includes(q);
        const matchesChannel = ret.channel.toLowerCase().includes(q);
        const matchesReason = ret.reason.toLowerCase().includes(q);
        const matchesSku = ret.items.some(
          (item) =>
            item.sku.toLowerCase().includes(q) ||
            item.name.toLowerCase().includes(q)
        );
        return (
          matchesId ||
          matchesOrder ||
          matchesCustomer ||
          matchesChannel ||
          matchesReason ||
          matchesSku
        );
      }

      return true;
    });
  }, [returnsList, activeTab, searchQuery]);

  const sortedReturns = useMemo(() => {
    if (!sortColumn) return filteredReturns;
    const copy = [...filteredReturns];
    const dir = sortDirection === "asc" ? 1 : -1;

    copy.sort((a, b) => {
      let valA;
      let valB;

      if (sortColumn === "refundAmount") {
        valA = parseCurrency(a.refundAmount);
        valB = parseCurrency(b.refundAmount);
      } else if (sortColumn === "customer") {
        valA = a.customer.name.toLowerCase();
        valB = b.customer.name.toLowerCase();
      } else {
        valA = String(a[sortColumn] ?? "").toLowerCase();
        valB = String(b[sortColumn] ?? "").toLowerCase();
      }

      if (valA < valB) return -1 * dir;
      if (valA > valB) return 1 * dir;
      return 0;
    });

    return copy;
  }, [filteredReturns, sortColumn, sortDirection]);

  const paginatedReturns = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedReturns.slice(start, start + pageSize);
  }, [sortedReturns, currentPage, pageSize]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleSearchClear = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleSort = (columnKey, nextDirection) => {
    setSortColumn(columnKey);
    setSortDirection(nextDirection);
    setCurrentPage(1);
  };

  const handleSelectRow = (rowId) => {
    setSelectedRowKeys((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId]
    );
  };

  const handleSelectAll = (checked, visibleRows) => {
    const visibleIds = visibleRows.map((r) => r.id);
    if (checked) {
      setSelectedRowKeys((prev) => Array.from(new Set([...prev, ...visibleIds])));
    } else {
      setSelectedRowKeys((prev) => prev.filter((id) => !visibleIds.includes(id)));
    }
  };

  const handleExport = (rowsToExport) => {
    const source = Array.isArray(rowsToExport) ? rowsToExport : sortedReturns;
    downloadCsv(
      "returns_export.csv",
      ["Return ID", "Order ID", "Customer", "Channel", "Type", "Reason", "Refund Amount", "Status", "QC Status"],
      source.map((r) => [
        r.id,
        r.orderId,
        r.customer.name,
        r.channel,
        r.returnType,
        r.reason,
        r.refundAmount,
        r.status,
        r.qcStatus,
      ])
    );
  };

  const handleBulkApprove = () => {
    let updatedCount = 0;
    setReturnsList((prev) =>
      prev.map((item) => {
        if (selectedRowKeys.includes(item.id) && item.status === "Requested") {
          updatedCount += 1;
          return { ...item, status: "Approved", timelineStage: 2 };
        }
        return item;
      })
    );
    setSelectedRowKeys([]);
    if (typeof showToast === "function") {
      if (updatedCount > 0) {
        showToast(`${updatedCount} return request(s) approved`, "green");
      } else {
        showToast("Only 'Requested' returns can be approved", "yellow");
      }
    }
  };

  const handleAdvanceReturn = (ret) => {
    let nextStatus = ret.status;
    let nextTimeline = ret.timelineStage;
    let nextQc = ret.qcStatus;
    let message = `${ret.id} status updated`;

    if (ret.status === "Requested") {
      nextStatus = "Approved";
      nextTimeline = 2;
      message = `${ret.id} approved for reverse pickup`;
    } else if (ret.status === "Approved") {
      nextStatus = "In transit";
      nextTimeline = 3;
      message = `Pickup started for ${ret.id}`;
    } else if (ret.status === "In transit") {
      nextStatus = "Refunded";
      nextTimeline = 4;
      nextQc = "QC pass";
      message = `QC passed & refund initiated for ${ret.id}`;
    } else {
      if (typeof showToast === "function") {
        showToast(`${ret.id} is already ${ret.status.toLowerCase()}`, "info");
      }
      return;
    }

    setReturnsList((prev) =>
      prev.map((item) =>
        item.id === ret.id
          ? {
              ...item,
              status: nextStatus,
              timelineStage: nextTimeline,
              qcStatus: nextQc,
            }
          : item
      )
    );
    if (typeof showToast === "function") {
      showToast(message, "green");
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "RETURN ID",
        sortable: true,
        render: (_, ret) => (
          <div className={styles.returnIdWrap}>
            <span className={styles.returnId}>{ret.id}</span>
            <span className={styles.orderRef}>{ret.orderId}</span>
          </div>
        ),
      },
      {
        key: "customer",
        header: "CUSTOMER",
        sortable: true,
        render: (_, ret) => (
          <div className={styles.customerWrapper}>
            <div
              className={styles.avatar}
              style={{ backgroundColor: ret.customer.bg }}
            >
              {ret.customer.initials}
            </div>
            <span className={styles.customerName}>{ret.customer.name}</span>
          </div>
        ),
      },
      {
        key: "channel",
        header: "CHANNEL",
        sortable: true,
        render: (_, ret) => (
          <div className={styles.channelWrapper}>
            <span
              className={styles.channelDot}
              style={{ backgroundColor: ret.channelColor }}
            />
            <span>{ret.channel}</span>
          </div>
        ),
      },
      {
        key: "reason",
        header: "ITEM & REASON",
        render: (_, ret) => (
          <div className={styles.reasonCell}>
            <span className={styles.itemsText} title={ret.itemsSummary}>
              {ret.itemsSummary}
            </span>
            <span className={styles.reasonSub} title={ret.reason}>
              {ret.reason}
            </span>
          </div>
        ),
      },
      {
        key: "returnType",
        header: "TYPE",
        sortable: true,
        render: (_, ret) => (
          <StatusBadge
            status={ret.returnType}
            variant={TYPE_VARIANT_MAP[ret.returnType] || "neutral"}
            dot={false}
            size="sm"
          />
        ),
      },
      {
        key: "refundAmount",
        header: "REFUND",
        sortable: true,
        render: (_, ret) => (
          <span className={styles.amountText}>{ret.refundAmount}</span>
        ),
      },
      {
        key: "status",
        header: "STATUS",
        sortable: true,
        render: (_, ret) => (
          <StatusBadge
            status={ret.status}
            variant={STATUS_VARIANT_MAP[ret.status]}
            size="sm"
          />
        ),
      },
      {
        key: "qcStatus",
        header: "QC STATUS",
        render: (_, ret) => <StatusBadge status={ret.qcStatus} size="sm" />,
      },
    ],
    []
  );

  const selectedReturnsList = useMemo(
    () => returnsList.filter((r) => selectedRowKeys.includes(r.id)),
    [returnsList, selectedRowKeys]
  );

  const handleRowClick = (ret) => {
    setSelectedReturnId((prev) => (prev === ret.id ? null : ret.id));
  };

  return (
    <div className={styles.returnsContainer}>
      <section className={styles.headerSection}>
        <h1 className={styles.pageTitle}>Returns</h1>
        <p className={styles.pageSubtitle}>
          {counts.all} return and RTO requests across all connected marketplaces
        </p>
      </section>

      <section className={styles.kpiGrid} aria-label="Return summary metrics">
        <div className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>Total returns</p>
          <p className={styles.kpiValue}>{counts.all}</p>
          <p className={`${styles.kpiSub} ${styles.subMuted}`}>Last 30 days</p>
        </div>

        <div className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>Pending approval</p>
          <p className={styles.kpiValue}>{counts.requested}</p>
          <p className={`${styles.kpiSub} ${styles.subOrange}`}>Needs review</p>
        </div>

        <div className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>In transit / Pickup</p>
          <p className={styles.kpiValue}>{counts.approved + counts.inTransit}</p>
          <p className={`${styles.kpiSub} ${styles.subMuted}`}>Reverse logistics</p>
        </div>

        <div className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>Refunded</p>
          <p className={styles.kpiValue}>{counts.refunded}</p>
          <p className={`${styles.kpiSub} ${styles.subGreen}`}>Completed payouts</p>
        </div>

        <div className={`${styles.kpiCard} tiles`}>
          <p className={styles.kpiLabel}>Rejected / QC error</p>
          <p className={styles.kpiValue}>{counts.rejected}</p>
          <p className={`${styles.kpiSub} ${styles.subRed}`}>Disputed items</p>
        </div>
      </section>

      <FilterToolbar
        className={styles.controlsBar}
        left={
          <FilterTabs
            variant="pill"
            size="md"
            activeColor="primary"
            tabs={filterTabs}
            activeTab={activeTab}
            onChange={handleTabChange}
          />
        }
        right={
          <>
            <SearchInput
              size="md"
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={handleSearchClear}
              placeholder="Search return ID, order ID, customer or SKU"
              aria-label="Search returns"
              className={styles.returnsSearch}
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleExport()}
              leftIcon={
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              }
            >
              Export
            </Button>
          </>
        }
      />

      <div className={styles.mainSplit}>
        <DataTable
          className={styles.returnsDataTable}
          columns={columns}
          data={paginatedReturns}
          rowKey="id"
          selectable
          selectedRowKeys={selectedRowKeys}
          onSelectRow={handleSelectRow}
          onSelectAll={handleSelectAll}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={handleRowClick}
          rowClassName={(row) =>
            selectedReturn?.id === row.id ? styles.tableRowSelected : ""
          }
          selectionBanner={
            selectedRowKeys.length > 0 ? (
              <div className={styles.selectionBanner}>
                <span className={styles.selectionCount}>
                  {selectedRowKeys.length} return{selectedRowKeys.length !== 1 ? "s" : ""} selected
                </span>
                <div className={styles.selectionActions}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleBulkApprove}
                  >
                    Approve selected
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleExport(selectedReturnsList)}
                  >
                    Export selected
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedRowKeys([])}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            ) : null
          }
          emptyContent={
            <EmptyState
              size="compact"
              title="No return requests found"
              description="Try clearing your filters or search keywords."
            />
          }
          footerContent={
            sortedReturns.length > 0 ? (
              <Pagination
                currentPage={currentPage}
                totalCount={sortedReturns.length}
                pageSize={pageSize}
                pageSizeOptions={[10, 15, 20, 50]}
                onPageChange={setCurrentPage}
                onPageSizeChange={(n) => {
                  setPageSize(n);
                  setCurrentPage(1);
                }}
              />
            ) : null
          }
        />

        {selectedReturn && (
          <aside className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <div className={styles.drawerHeaderLeft}>
                <h2 className={styles.drawerOrderId}>{selectedReturn.id}</h2>
                <p className={styles.drawerSubtitle}>
                  {selectedReturn.channel} · {selectedReturn.returnType}
                </p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedReturnId(null)}
                aria-label="Close return details"
              >
                ✕
              </button>
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => handleAdvanceReturn(selectedReturn)}
            >
              {selectedReturn.status === "Requested"
                ? "Approve return →"
                : selectedReturn.status === "Approved"
                ? "Mark pickup in transit →"
                : selectedReturn.status === "In transit"
                ? "Complete QC & process refund →"
                : selectedReturn.status === "Refunded"
                ? "Refund completed ✓"
                : "Dispute closed"}
            </Button>

            <div className={styles.drawerSection}>
              <h3 className={styles.sectionTitle}>Return Info</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Order ID</span>
                  <span className={styles.infoValue}>{selectedReturn.orderId}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Requested On</span>
                  <span className={styles.infoValue}>{selectedReturn.requestedAt}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Pickup · AWB</span>
                  <span className={styles.infoValue}>{selectedReturn.pickupCourier}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Refund Mode</span>
                  <span className={styles.infoValue}>{selectedReturn.refundMode}</span>
                </div>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Reason</span>
                <span className={styles.infoValue}>{selectedReturn.reason}</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <h3 className={styles.sectionTitle}>Return Timeline</h3>
              <div className={styles.timeline}>
                <div className={styles.timelineStep}>
                  <div
                    className={`${styles.timelineLine} ${
                      selectedReturn.timelineStage >= 2 ? styles.timelineLineActive : ""
                    }`}
                  />
                  <div className={`${styles.timelineDot} ${styles.timelineDotActive}`} />
                  <div className={styles.timelineContent}>
                    <p className={styles.timelineStepTitle}>Return requested</p>
                    <p className={styles.timelineStepSub}>{selectedReturn.requestedAt}</p>
                  </div>
                </div>

                <div className={styles.timelineStep}>
                  <div
                    className={`${styles.timelineLine} ${
                      selectedReturn.timelineStage >= 3 ? styles.timelineLineActive : ""
                    }`}
                  />
                  <div
                    className={`${styles.timelineDot} ${
                      selectedReturn.timelineStage >= 2 ? styles.timelineDotActive : ""
                    }`}
                  />
                  <div className={styles.timelineContent}>
                    <p className={styles.timelineStepTitle}>Pickup approved</p>
                    <p className={styles.timelineStepSub}>
                      {selectedReturn.timelineStage >= 2 ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>

                <div className={styles.timelineStep}>
                  <div
                    className={`${styles.timelineLine} ${
                      selectedReturn.timelineStage >= 4 ? styles.timelineLineActive : ""
                    }`}
                  />
                  <div
                    className={`${styles.timelineDot} ${
                      selectedReturn.timelineStage >= 3 ? styles.timelineDotActive : ""
                    }`}
                  />
                  <div className={styles.timelineContent}>
                    <p className={styles.timelineStepTitle}>Reverse transit</p>
                    <p className={styles.timelineStepSub}>
                      {selectedReturn.timelineStage >= 3 ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>

                <div className={styles.timelineStep}>
                  <div
                    className={`${styles.timelineDot} ${
                      selectedReturn.timelineStage >= 4 ? styles.timelineDotActive : ""
                    }`}
                  />
                  <div className={styles.timelineContent}>
                    <p className={styles.timelineStepTitle}>Warehouse QC &amp; Refund</p>
                    <p className={styles.timelineStepSub}>
                      {selectedReturn.timelineStage >= 4
                        ? selectedReturn.qcStatus
                        : "Pending"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <h3 className={styles.sectionTitle}>
                Returned Items ({selectedReturn.items.length})
              </h3>
              <div className={styles.itemsList}>
                {selectedReturn.items.map((item, idx) => (
                  <div key={idx} className={styles.itemCard}>
                    <div
                      className={styles.itemSwatch}
                      style={{ backgroundColor: item.color }}
                    />
                    <div className={styles.itemInfo}>
                      <p className={styles.itemName} title={item.name}>
                        {item.name}
                      </p>
                      <p className={styles.itemSku}>
                        Qty {item.qty} · SKU {item.sku}
                      </p>
                    </div>
                    <span className={styles.itemPrice}>{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.drawerSection}>
              <h3 className={styles.sectionTitle}>Pickup Address</h3>
              <div className={styles.addressCard}>
                <span className={styles.addressName}>{selectedReturn.address.name}</span>
                <span>{selectedReturn.address.line1}</span>
                <span>{selectedReturn.address.line2}</span>
                <span>{selectedReturn.address.phone}</span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
