
import { useState, useEffect, useMemo } from "react";
import styles from "../inventory.Inventory.module.css";
import StatCardsRow from "./Stock/StatCardsRow";
import { Modal, Pagination, FilterTabs, SearchInput, Button } from "../../../shared/design-system";
import { getGrnCount, getGrnList } from "../api/grnService";
import {
  MOCK_GRN_STATS,
  MOCK_GRN_ROWS,
  MOCK_GRN_SKU_LINES,
  GRN_PILLS as PILLS,
} from "../inventoryMocks";

/**
 * MOCK_GRN_STATS
 * Aggregate counts for the five stat cards and the quick-filter pills.
 */

/**
 * Maps a grn_status string → display label + CSS module class name applied on
 * top of the shared .statusBadge base class.
 */
const STATUS_CONFIG = {
  approved: { label: "Approved", cls: "badgeInStock" },
  pending_qc: { label: "Pending QC", cls: "badgeLowStock" },
  partial: { label: "Partial", cls: "badgeOverstock" },
  rejected: { label: "Rejected", cls: "badgeOOS" },
  draft: { label: "Draft", cls: "badgeDraft" },
};

/**
 * Resolves a raw status string into its display config.
 * @param {string} raw  - grn_status value from API or mock
 * @returns {{ label: string, cls: string }}
 */
function resolveStatus(raw = "") {
  return STATUS_CONFIG[raw.toLowerCase()] ?? { label: raw, cls: "" };
}

/**
 * Maps a SKU-line condition value → the CSS module class for its badge.
 * @type {{ [condition: string]: string }}
 */
const CONDITION_CLS = {
  good: "badgeInStock",
  damaged: "badgeOOS",
  defective: "badgeLowStock",
  missing: "badgeMissing",
};

/**
 * PILLS
 * Ordered list of quick-filter pills shown in the toolbar.
 * apiParam is appended to the base endpoint URL when fetching rows.
 */

/** Deterministic colour palette for supplier avatars. */
const AVATAR_PALETTE = [
  "#4f46e5", "#0891b2", "#059669", "#d97706",
  "#dc2626", "#7c3aed", "#db2777", "#0040D6",
];

/**
 * Derives a stable background colour from a supplier name string.
 * @param {string} name
 * @returns {string} hex colour
 */
function avatarBg(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

/**
 * Extracts up to 2 uppercase initials from a full name.
 * @param {string} name
 * @returns {string}
 */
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
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        background: avatarBg(name),
        color: "#ffffff",
        fontSize,
        fontWeight: 700,
        flexShrink: 0,
        letterSpacing: "0.02em",
      }}
    >
      {initials(name)}
    </span>
  );
}

/**
 * Formats an ISO timestamp as "Mon, Sep 12 2026".
 * @param {string|null} ts  ISO 8601 timestamp
 * @returns {string}
 */
function fmtDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-IN", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });
}

function GRNDetailModal({ row, onClose }) {
  const { label: statusLabel, cls: statusCls } = resolveStatus(row.grn_status);

  const skuLines = MOCK_GRN_SKU_LINES[row.grn_id] ?? [];

  const acceptRate = row.received_qty > 0
    ? Math.round((row.accepted_qty / row.received_qty) * 100)
    : 0;

  /**
   * Renders the context-sensitive primary action button based on status.
   * @returns {JSX.Element|null}
   */
  function renderPrimaryAction() {
    const status = (row.grn_status ?? "").toLowerCase();

    if (status === "pending_qc") {
      return (
        <button
          className={styles.distributeConfirmBtn}
          onClick={() => {
            console.info("[GRNDetailModal] Approving GRN:", row.grn_id);
            onClose();
          }}
        >
          Approve GRN
        </button>
      );
    }
    if (status === "draft") {
      return (
        <button
          className={styles.distributeConfirmBtn}
          onClick={() => {
            console.info("[GRNDetailModal] Submitting GRN for QC:", row.grn_id);
            onClose();
          }}
        >
          Submit for QC
        </button>
      );
    }
    if (status === "partial") {
      return (
        <button
          className={styles.distributeConfirmBtn}
          onClick={() => {
            console.info("[GRNDetailModal] Approving partial GRN:", row.grn_id);
            onClose();
          }}
        >
          Approve Partial
        </button>
      );
    }
    return null;
  }

  return (
    <Modal
      isOpen={Boolean(row)}
      onClose={onClose}
      size="xl"
      title={row.grn_id}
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
          {renderPrimaryAction()}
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
          <span className={styles.inwardDetailMetaLabel}>Inward Ref</span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#2563eb",
            }}
          >
            #{row.inward_ref}
          </span>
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
          <span className={styles.inwardDetailMetaLabel}>Received by</span>
          {row.received_by ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <SupplierAvatar name={row.received_by} size={22} />
              <div style={{ lineHeight: 1.3 }}>
                <span style={{ fontSize: 13, color: "#374151" }}>{row.received_by}</span>
                <span style={{ display: "block", fontSize: 11, color: "#9ca3af" }}>
                  {fmtDate(row.received_at)}
                </span>
              </div>
            </div>
          ) : (
            <span style={{ color: "#9ca3af", fontSize: 13 }}>—</span>
          )}
        </div>
      </div>

      <div className={styles.inwardSkuSection}>
        <p className={styles.inwardSkuSectionTitle}>SKU quality breakdown</p>

        {skuLines.length === 0 ? (
          <p className={styles.inwardSkuEmpty}>
            No SKU breakdown available for this GRN.
          </p>
        ) : (
          <div className={styles.inwardSkuTableWrap}>
            <table className={styles.inwardSkuTable}>
              <thead>
                <tr className={styles.inwardSkuHead}>
                  <th className={styles.inwardSkuThSku}>SKU</th>
                  <th className={styles.inwardSkuThName}>Product</th>
                  <th className={styles.inwardSkuThNum}>PO Qty</th>
                  <th className={styles.inwardSkuThNum}>Received</th>
                  <th className={styles.inwardSkuThNum}>Accepted</th>
                  <th className={styles.inwardSkuThNum}>Rejected</th>
                  <th className={styles.inwardSkuThStatus}>Condition</th>
                </tr>
              </thead>
              <tbody>
                {skuLines.map((line) => (
                  <tr key={line.sku_id} className={styles.inwardSkuRow}>
                    <td className={styles.inwardSkuTdSku}>{line.sku_id}</td>
                    <td className={styles.inwardSkuTdName}>{line.name}</td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.po_qty.toLocaleString("en-IN")}
                    </td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.received.toLocaleString("en-IN")}
                    </td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.accepted.toLocaleString("en-IN")}
                    </td>
                    <td className={styles.inwardSkuTdNum}>
                      {line.rejected.toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${styles[CONDITION_CLS[line.condition] ?? ""]
                          }`}
                        style={{ fontSize: 11 }}
                      >
                        <span className={styles.statusDot} />
                        {line.condition.charAt(0).toUpperCase() + line.condition.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {row.qc_notes && (
        <div style={{ padding: "0 0 4px 0" }}>
          <p className={styles.grnQcNoteLabel}>QC Notes:</p>
          <div className={styles.grnQcNote}>{row.qc_notes}</div>
        </div>
      )}

      <div className={styles.inwardDetailSummary}>
        <span>
          <strong>{row.received_qty.toLocaleString("en-IN")}</strong> received
        </span>
        <span className={styles.inwardDetailSumDivider}>·</span>
        <span>
          <strong>{row.accepted_qty.toLocaleString("en-IN")}</strong> accepted
        </span>
        <span className={styles.inwardDetailSumDivider}>·</span>
        <span>
          <strong>{row.rejected_qty.toLocaleString("en-IN")}</strong> rejected
        </span>
        <span className={styles.inwardDetailSumDivider}>·</span>
        <span className={styles.grnAcceptRateRow}>
          <strong>{acceptRate}%</strong> acceptance rate
          <div
            className={`${styles.stockBarTrack} ${styles.grnAcceptRateBar}`}
            title={`${acceptRate}% acceptance`}
          >
            <div
              className={`${styles.stockBarFill} ${styles.barInStock}`}
              style={{ width: `${Math.min(acceptRate, 100)}%` }}
            />
          </div>
        </span>
      </div>
    </Modal>
  );
}

export default function GrnInventory() {

  /** Aggregate pill counts (from API or mock). */
  const [counts, setCounts] = useState({
    total: "—", approved: "—", pendingQc: "—", partial: "—", rejected: "—",
  });

  /** Full row data (from API or mock). */
  const [items, setItems] = useState([]);

  /** Active quick-filter pill id. */
  const [filter, setFilter] = useState("total");

  /** Free-text search query (client-side only). */
  const [search, setSearch] = useState("");

  /** Set of selected grn_id strings. */
  const [selected, setSelected] = useState(new Set());

  /** The GRN row whose detail modal is open (null = closed). */
  const [detailRow, setDetailRow] = useState(null);

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const data = await getGrnCount();
        setCounts({
          total: data?.total ?? MOCK_GRN_STATS.total,
          approved: data?.approved ?? MOCK_GRN_STATS.approved,
          pendingQc: data?.pendingQc ?? MOCK_GRN_STATS.pendingQc,
          partial: data?.partial ?? MOCK_GRN_STATS.partial,
          rejected: data?.rejected ?? MOCK_GRN_STATS.rejected,
        });
      } catch (err) {
        console.warn("[GrnInventory] /grn-count failed – using mock counts.", err);
        setCounts(MOCK_GRN_STATS);
      }
    }
    fetchCounts();
  }, []);

  useEffect(() => {
    async function fetchRows() {
      const pill = PILLS.find((p) => p.id === filter);
      const apiParam = pill?.apiParam ?? "";

      try {
        const data = await getGrnList(apiParam);

        const rows = Array.isArray(data) && data.length > 0
          ? data
          : filter === "total"
            ? MOCK_GRN_ROWS
            : MOCK_GRN_ROWS.filter((r) => r.grn_status === filter);

        setItems(rows);
        setPage(1);
        setSelected(new Set());
      } catch (err) {
        console.warn("[GrnInventory] /grn request failed – using mock rows.", err);
        const rows = filter === "total"
          ? MOCK_GRN_ROWS
          : MOCK_GRN_ROWS.filter((r) => r.grn_status === filter);
        setItems(rows);
        setPage(1);
        setSelected(new Set());
      }
    }
    fetchRows();
  }, [filter]);

  /** Items after client-side search filtering on grn_id or supplier name. */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (row) =>
        (row.grn_id ?? "").toLowerCase().includes(q) ||
        (row.supplier ?? "").toLowerCase().includes(q)
    );
  }, [items, search]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((r) => selected.has(r.grn_id));

  /** Toggle all visible page rows in or out of the selection. */
  function toggleAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageItems.forEach((r) => next.delete(r.grn_id));
      } else {
        pageItems.forEach((r) => next.add(r.grn_id));
      }
      return next;
    });
  }

  /**
   * Toggle a single row in or out of the selection.
   * @param {string} id  grn_id
   */
  function toggleRow(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const pillsWithCounts = PILLS.map((p) => {
    const count = p.id === "total" ? counts.total
      : p.id === "approved" ? counts.approved
        : p.id === "pending_qc" ? counts.pendingQc
          : p.id === "partial" ? counts.partial
            : p.id === "rejected" ? counts.rejected
              : "—";
    return {
      ...p,
      label: `${p.label}${count !== "—" ? " " + count : ""}`,
    };
  });

  return (
    <div className={styles.stockRoot}>

      <StatCardsRow cards={[
        { label: "Total GRNs",       value: counts.total,     sub: "Across all suppliers" },
        { label: "Approved",         value: counts.approved,  sub: "Stock updated" },
        { label: "Pending QC",       value: counts.pendingQc, sub: "Awaiting review",  subClass: styles.subWarn },
        { label: "Rejected",         value: counts.rejected,  sub: "Being returned",   subClass: styles.subDanger },
        { label: "Acceptance Rate",  value: "96.8%",          sub: "Units quality-passed" },
      ]} />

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
                <rect x="1" y="2.5" width="12" height="10.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M1 5.5h12" stroke="currentColor" strokeWidth="1.4" />
                <path d="M4.5 1v3M9.5 1v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            }
          >
            Last 30 days
          </Button>
        </div>

        <SearchInput
          size="sm"
          placeholder="Search by GRN ID or supplier"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          onClear={() => { setSearch(""); setPage(1); }}
          aria-label="Search GRN records"
        />

        <div className={styles.actionGroup}>
          <Button
            variant="secondary"
            size="sm"
            title="Export GRN records"
            leftIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 1v8M4 7l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          >
            Export
          </Button>

          <Button
            variant="primary"
            size="sm"
            leftIcon={
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            }
          >
            Create GRN
          </Button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className={styles.selectionBanner} role="status" aria-live="polite">
          <span className={styles.selectionCount}>
            {selected.size} GRN{selected.size !== 1 ? "s" : ""} selected
          </span>
          <div className={styles.selectionActions}>
            <button className={styles.selActionBtn}>Mark approved</button>
            <button className={styles.selActionBtn}>Export selected</button>
            <button className={`${styles.selActionBtn} ${styles.selActionDanger}`}>Delete</button>
          </div>
        </div>
      )}

      <div className={styles.tableWrapper} role="region" aria-label="GRN records table">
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
              <th className={styles.thCell} style={{ minWidth: 130 }}>GRN ID&nbsp;▼</th>
              <th className={styles.thCell}>STATUS</th>
              <th className={styles.thCell}>INWARD REF</th>
              <th className={styles.thCell} style={{ minWidth: 180 }}>SUPPLIER</th>
              <th className={styles.thNum}>SKUS</th>
              <th className={styles.thNum}>RECEIVED</th>
              <th className={styles.thNum}>ACCEPTED</th>
              <th className={styles.thNum}>REJECTED</th>
              <th className={styles.thCell}>WAREHOUSE</th>
              <th className={styles.thCell} style={{ minWidth: 130 }}>DATE&nbsp;▼</th>
              <th className={styles.thCell} style={{ minWidth: 120 }}>RECEIVED BY</th>
              <th className={styles.thActions}>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={13} className={styles.emptyRow}>
                  No GRN records found.
                </td>
              </tr>
            ) : (
              pageItems.map((row) => {
                const id = row.grn_id;
                const isChecked = selected.has(id);
                const { label: statusLabel, cls: statusCls } = resolveStatus(row.grn_status);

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
                        aria-label={`Select ${id}`}
                      />
                    </td>

                    <td className={styles.tdCell}>
                      <button
                        className={styles.inwardIdBtn}
                        onClick={() => setDetailRow(row)}
                        title={`View details for ${id}`}
                      >
                        {id}
                      </button>
                    </td>

                    <td className={styles.tdCell}>
                      <span className={`${styles.statusBadge} ${styles[statusCls]}`}>
                        <span className={styles.statusDot} />
                        {statusLabel}
                      </span>
                    </td>

                    <td className={styles.tdCell}>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#2563eb",
                        }}
                      >
                        #{row.inward_ref}
                      </span>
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

                    <td className={styles.tdNum}>{row.sku_count ?? 0}</td>

                    <td className={styles.tdNum}>
                      {(row.received_qty ?? 0).toLocaleString("en-IN")}
                    </td>

                    <td className={styles.tdNum}>
                      {(row.accepted_qty ?? 0).toLocaleString("en-IN")}
                    </td>

                    <td className={styles.tdNum}>
                      {(row.rejected_qty ?? 0).toLocaleString("en-IN")}
                    </td>

                    <td className={styles.tdCell}>
                      <div className={styles.warehouseCell}>
                        <span className={styles.warehouseDot} />
                        {row.warehouse ?? "—"}
                      </div>
                    </td>

                    <td className={styles.tdCell} style={{ fontSize: 12, color: "#6b7280" }}>
                      {fmtDate(row.received_at)}
                    </td>

                    <td className={styles.tdCell}>
                      {row.received_by ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <SupplierAvatar name={row.received_by} size={22} />
                          <span style={{ fontSize: 13, color: "#374151" }}>
                            {row.received_by}
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: "#9ca3af" }}>—</span>
                      )}
                    </td>

                    <td className={styles.tdActions}>
                      <button
                        className={styles.actionBtn}
                        title="View GRN details"
                        aria-label={`View ${id}`}
                        onClick={() => setDetailRow(row)}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <ellipse cx="7" cy="7" rx="5.5" ry="3.5" stroke="currentColor" strokeWidth="1.3" />
                          <circle cx="7" cy="7" r="1.5" fill="currentColor" />
                        </svg>
                      </button>

                      <button
                        className={styles.actionBtn}
                        title="More actions"
                        aria-label="More actions"
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="3" r="1" fill="currentColor" />
                          <circle cx="7" cy="7" r="1" fill="currentColor" />
                          <circle cx="7" cy="11" r="1" fill="currentColor" />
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
        <GRNDetailModal
          row={detailRow}
          onClose={() => setDetailRow(null)}
        />
      )}

    </div>
  );
}

