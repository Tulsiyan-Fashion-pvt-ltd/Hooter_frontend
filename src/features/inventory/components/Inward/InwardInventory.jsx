
import { useState, useEffect, useMemo } from "react";
import { useNavigate }                  from "react-router-dom";

import styles from "../../inventory.Inventory.module.css";
import CreateInwardPopup from "./CreateInwardPopup";
import { Modal, Pagination, FilterTabs, SearchInput, Button } from "../../../../shared/design-system";
import { getInwardCount, getInwardList } from "../../api/inwardService";
import {
  MOCK_INWARD_COUNTS as MOCK_COUNTS,
  MOCK_INWARD_ROWS,
  MOCK_INWARD_SKU_LINES as MOCK_SKU_LINES,
  INWARD_PILLS as PILLS,
} from "../../inventoryMocks";

/**
 * MOCK_COUNTS
 * Aggregate counts for the quick-filter pills.
 * Matches the "47 total records across…" screenshot exactly.
 */

/**
 * Maps an inward_status string → display label + CSS class (applied on top
 * of the shared .statusBadge base class).
 */
const STATUS_CONFIG = {
  completed: { label: "Completed",   cls: "badgeInStock"   },
  pending:   { label: "Pending",     cls: "badgeLowStock"  },
  partial:   { label: "Partial",     cls: "badgeOverstock" },
  draft:     { label: "Saved draft", cls: "badgeDraft"     },
};

function resolveStatus(raw = "") {
  return STATUS_CONFIG[raw.toLowerCase()] ?? { label: raw, cls: "" };
}

/** Maps a SKU-line status → badge class. */
const SKU_LINE_STATUS_CLS = {
  received: "badgeInStock",
  partial:  "badgeOverstock",
  pending:  "badgeLowStock",
};

const AVATAR_PALETTE = [
  "#4f46e5", "#0891b2", "#059669", "#d97706",
  "#dc2626", "#7c3aed", "#db2777", "#0040D6",
];

function avatarBg(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

/**
 * SupplierAvatar
 * A 2-letter coloured circle derived from the name (no external images needed).
 *
 * Props:
 *  name   string   Full name to derive initials + colour from
 *  size   number   Diameter in px (default 28)
 */
function SupplierAvatar({ name, size = 28 }) {
  const fontSize = size < 32 ? 11 : 13;
  return (
    <span
      aria-hidden="true"
      style={{
        display:        "inline-flex",
        alignItems:     "center",
        justifyContent: "center",
        width:          size,
        height:         size,
        borderRadius:   "50%",
        background:     avatarBg(name),
        color:          "#ffffff",
        fontSize,
        fontWeight:     700,
        flexShrink:     0,
        letterSpacing:  "0.02em",
      }}
    >
      {initials(name)}
    </span>
  );
}

/** Formats an ISO timestamp as "Mon, Sep 12 2026" */
function fmtDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-IN", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });
}

function InwardDetailModal({ row, onClose }) {
  const navigate = useNavigate();

  const { label: statusLabel, cls: statusCls } = resolveStatus(row.inward_status);

  const skuLines = MOCK_SKU_LINES[row.inward_id] ?? [];

  const totalOrdered  = skuLines.reduce((s, l) => s + l.ordered,  0);
  const totalReceived = skuLines.reduce((s, l) => s + l.received, 0);

  const canComplete = !["completed", "cancelled"].includes(
    (row.inward_status ?? "").toLowerCase()
  );

  return (
    <Modal
      isOpen={Boolean(row)}
      onClose={onClose}
      size="lg"
      title={`Inward #${row.inward_id}`}
      headerActions={
        <span className={`${styles.statusBadge} ${styles[statusCls]}`}>
          <span className={styles.statusDot} />
          {statusLabel}
        </span>
      }
      bodyClassName={styles.inwardDetailModalBody}
      footerActions={
        <div className={styles.distributeFooter}>
          <button
            className={styles.distributeCancelBtn}
            onClick={onClose}
          >
            Close
          </button>

          {canComplete && (
            <button
              className={styles.distributeConfirmBtn}
              onClick={() => {
                onClose();
                navigate(`./entry?id=${row.inward_id}`);
              }}
            >
              Complete Inwarding →
            </button>
          )}
        </div>
      }
    >
      <div className={styles.inwardDetailMeta}>

        <div className={styles.inwardDetailMetaItem}>
          <span className={styles.inwardDetailMetaLabel}>Supplier</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <SupplierAvatar name={row.supplier ?? "?"} size={24} />
            <div style={{ lineHeight: 1.3 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
                {row.supplier ?? "—"}
              </span>
              {row.supplier_location && (
                <span style={{ display: "block", fontSize: 11, color: "#9ca3af" }}>
                  {row.supplier_location}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.inwardDetailMetaItem}>
          <span className={styles.inwardDetailMetaLabel}>Warehouse</span>
          <div className={styles.warehouseCell}>
            <span className={styles.warehouseDot} />
            <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
              {row.warehouse ?? "—"}
            </span>
          </div>
        </div>

        <div className={styles.inwardDetailMetaItem}>
          <span className={styles.inwardDetailMetaLabel}>Created</span>
          <span style={{ fontSize: 13, color: "#374151" }}>
            {fmtDate(row.created_at)}
          </span>
        </div>

        <div className={styles.inwardDetailMetaItem}>
          <span className={styles.inwardDetailMetaLabel}>Updated by</span>
          {row.updated_by ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <SupplierAvatar name={row.updated_by} size={22} />
              <span style={{ fontSize: 13, color: "#374151" }}>{row.updated_by}</span>
            </div>
          ) : (
            <span style={{ color: "#9ca3af", fontSize: 13 }}>—</span>
          )}
        </div>
      </div>

      <div className={styles.inwardSkuSection}>
        <p className={styles.inwardSkuSectionTitle}>Items received</p>

        {skuLines.length === 0 ? (
          <p className={styles.inwardSkuEmpty}>
            No item breakdown available — open the full entry to see details.
          </p>
        ) : (
          <div className={styles.inwardSkuTableWrap}>
            <table className={styles.inwardSkuTable}>
              <thead>
                <tr className={styles.inwardSkuHead}>
                  <th className={styles.inwardSkuThSku}>SKU</th>
                  <th className={styles.inwardSkuThName}>Product</th>
                  <th className={styles.inwardSkuThNum}>Ordered</th>
                  <th className={styles.inwardSkuThNum}>Received</th>
                  <th className={styles.inwardSkuThStatus}>Status</th>
                </tr>
              </thead>
              <tbody>
                {skuLines.map((line) => (
                  <tr key={line.sku_id} className={styles.inwardSkuRow}>
                    <td className={styles.inwardSkuTdSku}>{line.sku_id}</td>
                    <td className={styles.inwardSkuTdName}>{line.name}</td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.ordered.toLocaleString("en-IN")}
                    </td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.received.toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          styles[SKU_LINE_STATUS_CLS[line.status] ?? ""]
                        }`}
                        style={{ fontSize: 11 }}
                      >
                        <span className={styles.statusDot} />
                        {line.status.charAt(0).toUpperCase() + line.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={styles.inwardDetailSummary}>
        <span>
          <strong>{row.sku_count ?? skuLines.length}</strong> SKUs
        </span>
        <span className={styles.inwardDetailSumDivider}>·</span>
        <span>
          <strong>
            {(row.total_quantity ?? totalOrdered).toLocaleString("en-IN")}
          </strong>{" "}
          units ordered
        </span>
        {totalReceived > 0 && (
          <>
            <span className={styles.inwardDetailSumDivider}>·</span>
            <span>
              <strong>{totalReceived.toLocaleString("en-IN")}</strong> received
            </span>
          </>
        )}
      </div>
    </Modal>
  );
}

export default function InwardInventory() {

  /** Aggregate pill counts (from API or mock). */
  const [counts, setCounts] = useState({
    total: "—", completed: "—", pending: "—", partial: "—", draft: "—",
  });

  /** Full row data (from API or mock). */
  const [items,        setItems]        = useState([]);

  /** Active quick-filter pill id. */
  const [filter,       setFilter]       = useState("total");

  /** Free-text search query (client-side only). */
  const [search,       setSearch]       = useState("");

  /** Set of selected inward_id values. */
  const [selected,     setSelected]     = useState(new Set());

  /** The inward row whose detail modal is open (null = closed). */
  const [detailRow,    setDetailRow]    = useState(null);

  /** Controls visibility of the Create Inward popup. */
  const [showPopup,    setShowPopup]    = useState(false);

  /** Bumped after creating a new inward to trigger re-fetch. */
  const [refreshToken, setRefreshToken] = useState(0);

  const [page,         setPage]         = useState(1);
  const [rowsPerPage,  setRowsPerPage]  = useState(10);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const data = await getInwardCount();

        let draftCount = 0;
        try {
          const storage = JSON.parse(window.localStorage.getItem("inwardEntry") || "{}");
          draftCount = Object.keys(storage).length;
        } catch { /* ignore */ }

        setCounts({
          total:     data?.total     ?? MOCK_COUNTS.total,
          completed: data?.completed ?? MOCK_COUNTS.completed,
          pending:   data?.pending   ?? MOCK_COUNTS.pending,
          partial:   data?.partial   ?? MOCK_COUNTS.partial,
          draft:     draftCount || MOCK_COUNTS.draft,
        });
      } catch (err) {
        console.warn("[InwardInventory] /inward-count failed – using mock counts.", err);
        setCounts(MOCK_COUNTS);
      }
    }
    fetchCounts();
  }, [refreshToken]);

  useEffect(() => {
    async function fetchRows() {
      try {
        if (filter === "draft") {
          const data    = await getInwardList("");
          const storage = JSON.parse(window.localStorage.getItem("inwardEntry") || "{}");
          const drafts  = Array.isArray(data)
            ? data.filter((r) => storage[r.inward_id])
            : [];

          setItems(drafts.length > 0 ? drafts : MOCK_INWARD_ROWS.filter((r) => r._hasDraft));
          setPage(1);
          setSelected(new Set());
          return;
        }

        const pill  = PILLS.find((p) => p.id === filter);
        const param = pill?.apiParam ?? "";
        const data  = await getInwardList(param);

        const rows = Array.isArray(data) && data.length > 0
          ? data
          : filter === "total"
            ? MOCK_INWARD_ROWS
            : MOCK_INWARD_ROWS.filter((r) => r.inward_status === filter);

        setItems(rows);
        setPage(1);
        setSelected(new Set());
      } catch (err) {
        console.warn("[InwardInventory] /inward request failed – using mock rows.", err);
        const rows = filter === "total"
          ? MOCK_INWARD_ROWS
          : MOCK_INWARD_ROWS.filter((r) => r.inward_status === filter);
        setItems(rows);
        setPage(1);
        setSelected(new Set());
      }
    }
    fetchRows();
  }, [filter, refreshToken]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (row) =>
        String(row.inward_id).toLowerCase().includes(q) ||
        (row.supplier ?? "").toLowerCase().includes(q)
    );
  }, [items, search]);

  const pageItems  = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((r) => selected.has(r.inward_id));

  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageItems.forEach((r) => next.delete(r.inward_id));
      } else {
        pageItems.forEach((r) => next.add(r.inward_id));
      }
      return next;
    });
  }

  function toggleRow(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const pillsWithCounts = PILLS.map((p) => ({
    ...p,
    label: `${p.label}${counts[p.id] !== "—" ? " " + counts[p.id] : ""}`,
  }));

  return (
    <div className={styles.stockRoot}>

      <p className={styles.inwardSubtitle}>
        {counts.total !== "—" ? `${counts.total} total records` : "Loading…"}
        &nbsp;across multiple suppliers and 3 warehouses
      </p>

      <div className={styles.toolbar}>

        <FilterTabs
          variant="pill"
          size="sm"
          tabs={pillsWithCounts}
          activeTab={filter}
          onChange={setFilter}
        />

        <div className={styles.dropdownGroup}>
          <select className={styles.toolbarSelect} aria-label="Filter by supplier">
            <option value="">Supplier ▾</option>
            <option value="kayya">Kayya Textiles</option>
            <option value="nova">Nova Apparel Co.</option>
            <option value="silverline">Silverline Footwear</option>
            <option value="urban">Urban Mills Pvt Ltd</option>
            <option value="radiant">Radiant Denim Works</option>
          </select>

          <select className={styles.toolbarSelect} aria-label="Filter by warehouse">
            <option value="">Warehouse ▾</option>
            <option value="wh1">Bhiwandi WH-1</option>
            <option value="wh2">Gurugram WH-2</option>
            <option value="wh3">Bengaluru WH-3</option>
          </select>

          <Button
            variant="secondary"
            size="sm"
            aria-label="Select date range"
            leftIcon={
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <rect x="1" y="2.5" width="12" height="10.5" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M1 5.5h12" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M4.5 1v3M9.5 1v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            }
          >
            Last 30 days
          </Button>
        </div>

        <SearchInput
          size="sm"
          placeholder="Search by file name"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          onClear={() => { setSearch(""); setPage(1); }}
          aria-label="Search inward records"
        />

        <div className={styles.actionGroup}>
          <Button
            variant="secondary"
            size="sm"
            title="Export inward records"
            leftIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 1v8M4 7l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
          >
            Export
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowPopup(true)}
            leftIcon={
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            }
          >
            Create inward
          </Button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className={styles.selectionBanner} role="status" aria-live="polite">
          <span className={styles.selectionCount}>
            {selected.size} record{selected.size !== 1 ? "s" : ""} selected
          </span>
          <div className={styles.selectionActions}>
            <button className={styles.selActionBtn}>Mark completed</button>
            <button className={styles.selActionBtn}>Assign warehouse</button>
            <button className={styles.selActionBtn}>Export selected</button>
            <button className={`${styles.selActionBtn} ${styles.selActionDanger}`}>Delete</button>
          </div>
        </div>
      )}

      <div className={styles.tableWrapper} role="region" aria-label="Inward records table">
        <table className={styles.dataTable}>

          <thead>
            <tr className={styles.tableHead}>
              <th className={styles.thCheck}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={allPageSelected}
                  onChange={toggleAll}
                  aria-label="Select all visible rows"
                />
              </th>
              <th className={styles.thCell} style={{ minWidth: 110 }}>INWARD ID&nbsp;▼</th>
              <th className={styles.thCell}>STATUS</th>
              <th className={styles.thCell} style={{ minWidth: 180 }}>SUPPLIER</th>
              <th className={styles.thNum}>SKUS</th>
              <th className={styles.thNum}>QUANTITY</th>
              <th className={styles.thCell}>WAREHOUSE</th>
              <th className={styles.thCell} style={{ minWidth: 130 }}>CREATED&nbsp;▼</th>
              <th className={styles.thCell} style={{ minWidth: 140 }}>LAST UPDATED BY</th>
              <th className={styles.thActions}>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={10} className={styles.emptyRow}>
                  No inward records found.
                </td>
              </tr>
            ) : (
              pageItems.map((row) => {
                const id        = row.inward_id;
                const isChecked = selected.has(id);
                const { label: statusLabel, cls: statusCls } = resolveStatus(row.inward_status);

                let hasDraft = Boolean(row._hasDraft);
                if (!hasDraft) {
                  try {
                    const storage = JSON.parse(window.localStorage.getItem("inwardEntry") || "{}");
                    hasDraft = Boolean(storage[id]);
                  } catch { /* ignore */ }
                }

                return (
                  <tr
                    key={id}
                    className={`${styles.tableRow} ${isChecked ? styles.tableRowSelected : ""}`}
                  >
                    <td className={styles.tdCheck}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={isChecked}
                        onChange={() => toggleRow(id)}
                        aria-label={`Select inward #${id}`}
                      />
                    </td>

                    <td className={styles.tdCell}>
                      <button
                        className={styles.inwardIdBtn}
                        onClick={() => setDetailRow(row)}
                        title={`View details for Inward #${id}`}
                      >
                        #{id}
                      </button>
                    </td>

                    <td className={styles.tdCell}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span className={`${styles.statusBadge} ${styles[statusCls]}`}>
                          <span className={styles.statusDot} />
                          {statusLabel}
                        </span>
                        {hasDraft && (
                          <span className={`${styles.statusBadge} ${styles.badgeDraft}`}>
                            <span className={styles.statusDot} />
                            Saved draft
                          </span>
                        )}
                      </div>
                    </td>

                    <td className={styles.tdCell}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <SupplierAvatar name={row.supplier ?? "?"} />
                        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
                            {row.supplier ?? "Unknown supplier"}
                          </span>
                          {row.supplier_location && (
                            <span style={{ fontSize: 11, color: "#9ca3af" }}>
                              {row.supplier_location}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className={styles.tdNum}>{row.sku_count ?? row.skus ?? 0}</td>

                    <td className={styles.tdNum}>
                      {(row.total_quantity ?? row.quantity ?? 0).toLocaleString("en-IN")}
                    </td>

                    <td className={styles.tdCell}>
                      <div className={styles.warehouseCell}>
                        <span className={styles.warehouseDot} />
                        {row.warehouse ?? "—"}
                      </div>
                    </td>

                    <td className={styles.tdCell} style={{ fontSize: 12, color: "#6b7280" }}>
                      {fmtDate(row.created_at)}
                    </td>

                    <td className={styles.tdCell}>
                      {row.updated_by ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <SupplierAvatar name={row.updated_by} size={22} />
                          <span style={{ fontSize: 13, color: "#374151" }}>
                            {row.updated_by}
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: "#9ca3af" }}>—</span>
                      )}
                    </td>

                    <td className={styles.tdActions}>
                      <button
                        className={styles.actionBtn}
                        title="View details"
                        aria-label={`View inward #${id}`}
                        onClick={() => setDetailRow(row)}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <ellipse cx="7" cy="7" rx="5.5" ry="3.5" stroke="currentColor" strokeWidth="1.3"/>
                          <circle cx="7" cy="7" r="1.5" fill="currentColor"/>
                        </svg>
                      </button>

                      <button
                        className={styles.actionBtn}
                        title="More actions"
                        aria-label="More actions"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="3"  r="1" fill="currentColor"/>
                          <circle cx="7" cy="7"  r="1" fill="currentColor"/>
                          <circle cx="7" cy="11" r="1" fill="currentColor"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalCount={filtered.length}
        pageSize={rowsPerPage}
        pageSizeOptions={[10, 15, 20, 50]}
        onPageChange={(nextPage) => setPage(nextPage)}
        onPageSizeChange={(nextSize) => {
          setRowsPerPage(nextSize);
          setPage(1);
        }}
        showTotal={true}
        showPageSizeSelector={true}
        className={styles.stockPagination}
      />

      {detailRow && (
        <InwardDetailModal
          row={detailRow}
          onClose={() => setDetailRow(null)}
        />
      )}

      {showPopup && (
        <CreateInwardPopup
          close={() => setShowPopup(false)}
          complete={() => {
            setShowPopup(false);
            setRefreshToken((t) => t + 1);
          }}
        />
      )}

    </div>
  );
}
