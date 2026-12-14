import { useState, useEffect, useMemo } from "react";
import styles from "../css/pages/Catalog.module.css";
import { Link } from "react-router-dom";
import {
  getProducts,
  deleteProduct,
  getUploadedCategories,
  getProductCounts,
} from "../services/catalogService";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import AmazonIcon from '../assets/icons/brands/amazon.jpg';
import FlipkartIcon from '../assets/icons/brands/flipkart.jpg';
import ShopifyIcon from '../assets/icons/brands/shopify.jpg';
import { Switch } from "../components/switch";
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
import { downloadCsv } from "../shared/utils/exportCsv";

// SVG Icons
const DownloadIcon = () => (
  <svg
    width="14"
    height="14"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
    />
  </svg>
);

const EditIcon = () => (
  <svg
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
    />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    pending: 0,
    completed: 0,
    total: 0,
    actionRequired: 0,
    qcError: 0,
    draft: 0,
  });

  // Table State
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [paginationData, setPaginationData] = useState({
    totalItems: 0,
    totalPages: 1,
  });
  const [activeTab, setActiveTab] = useState("All");
  const [searchSku, setSearchSku] = useState("");
  const [uploadedCategories, setUploadedCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("asc");

  const [showProductSync, setShowProductSync] = useState(null);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    target: null, // { type: 'single', product: {...} } | { type: 'bulk', count: number }
    isLoading: false,
    error: "",
  });

  useEffect(() => {
    fetchCatalogs();
  }, [currentPage, rowsPerPage, activeTab, activeCategory]);

  const fetchCatalogs = async () => {
    try {
      setLoading(true);
      setError("");

      let statusParam = "";
      if (activeTab === "Pending") statusParam = "pending";
      else if (activeTab === "Completed") statusParam = "completed";
      else if (activeTab !== "All") statusParam = activeTab.toLowerCase();

      const params = {
        category: activeCategory !== "All" ? activeCategory : undefined,
        status: statusParam || undefined,
        rows: rowsPerPage,
        page: currentPage,
      };

      const [data, catData, countData] = await Promise.all([
        getProducts(params),
        getUploadedCategories().catch((e) => {
          console.error(e);
          return { categories: [] };
        }),
        getProductCounts().catch((e) => {
          console.error(e);
          return { count: {} };
        }),
      ]);

      setProducts(data.catalog_list || []);
      const pageInfo = data.pagitation || data.pagination || {};
      setPaginationData({
        totalItems: pageInfo.total_items || 0,
        totalPages: pageInfo.total_pages || 1,
      });
      setUploadedCategories(catData.categories || []);
      const count = countData.count || {};
      setStats({
        total: count.total || 0,
        pending: count.pending || 0,
        completed: count.completed || 0,
        actionRequired: count.action_required || count["action required"] || 0,
        qcError: count.qc_error || count["qc error"] || 0,
        draft: count.draft || 0,
      });
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "An error occurred while fetching catalogs");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const openSingleDeleteModal = (product) => {
    setDeleteModal({
      isOpen: true,
      target: { type: "single", product },
      isLoading: false,
      error: "",
    });
  };

  const openBulkDeleteModal = () => {
    if (selectedProducts.length === 0) return;
    setDeleteModal({
      isOpen: true,
      target: { type: "bulk", count: selectedProducts.length },
      isLoading: false,
      error: "",
    });
  };

  const closeDeleteModal = () => {
    if (deleteModal.isLoading) return;
    setDeleteModal({
      isOpen: false,
      target: null,
      isLoading: false,
      error: "",
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.target) return;
    setDeleteModal((prev) => ({ ...prev, isLoading: true, error: "" }));

    try {
      if (deleteModal.target.type === "single") {
        const uskuId = deleteModal.target.product.usku_id;
        await deleteProduct(uskuId);
        setSelectedProducts((prev) => prev.filter((id) => id !== uskuId));
      } else if (deleteModal.target.type === "bulk") {
        // Delete selected products sequentially
        for (const uskuId of selectedProducts) {
          try {
            await deleteProduct(uskuId);
          } catch (e) {
            console.error(`Failed to delete ${uskuId}:`, e);
          }
        }
        setSelectedProducts([]);
      }

      await fetchCatalogs();
      closeDeleteModal();
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteModal((prev) => ({
        ...prev,
        isLoading: false,
        error: err.message || "Failed to delete product.",
      }));
    }
  };

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedProducts(filteredProducts.map((p) => p.usku_id));
    } else {
      setSelectedProducts([]);
    }
  };

  const toggleSelect = (uskuId) => {
    setSelectedProducts((prev) =>
      prev.includes(uskuId)
        ? prev.filter((id) => id !== uskuId)
        : [...prev, uskuId],
    );
  };

  function snakeToPlainText(snake) {
    if (!snake) return "";
    return snake.charAt(0).toUpperCase() + snake.slice(1).replace("_", " ");
  }

  // Helper for mock date based on ID length or just fallback
  const getMockDate = (index) => {
    const dates = [
      "Fri, Sep 12 2026",
      "Thu, Sep 11 2026",
      "Wed, Sep 10 2026",
      "Tue, Sep 9 2026",
    ];
    return dates[index % dates.length];
  };

  // Filter logic (now mostly handled by backend, except search)
  const filteredProducts = products.filter((p) => {
    // Search filter
    if (searchSku.trim()) {
      const q = searchSku.toLowerCase().trim();
      const matchSku =
        (p.sku_id || "").toLowerCase().includes(q) ||
        (p.usku_id || "").toLowerCase().includes(q);
      const matchTitle = (p.product_title || "").toLowerCase().includes(q);
      if (!matchSku && !matchTitle) return false;
    }
    return true;
  });

  // Pagination logic
  const totalItems = paginationData.totalItems;

  const sortedProducts = useMemo(() => {
    if (!sortColumn) return filteredProducts;
    const copy = [...filteredProducts];
    const dir = sortDirection === "asc" ? 1 : -1;
    copy.sort((a, b) => {
      const timeA = a[sortColumn] ? new Date(a[sortColumn]).getTime() : 0;
      const timeB = b[sortColumn] ? new Date(b[sortColumn]).getTime() : 0;
      return (timeA - timeB) * dir;
    });
    return copy;
  }, [filteredProducts, sortColumn, sortDirection]);

  const currentProducts = sortedProducts;

  const handleSort = (columnKey, nextDirection) => {
    setSortColumn(columnKey);
    setSortDirection(nextDirection);
  };

  const handleExport = () => {
    downloadCsv(
      "catalog_export.csv",
      ["Product", "SKU", "Category", "Status", "Compared Price", "Price", "Purchasing Cost"],
      currentProducts.map((p) => [
        p.product_title || "Untitled Product",
        p.sku_id || p.usku_id || "",
        p.type_name || snakeToPlainText(p.product_type) || "Kurta",
        snakeToPlainText(p.status) || "Draft",
        p.compared_price ?? "-",
        p.price ?? "1299",
        p.purchasing_cost ?? "1299",
      ])
    );
  };

  const tabs = [
    { id: "All", label: "All", count: stats.total },
    { id: "Pending", label: "Pending", count: stats.pending },
    { id: "Completed", label: "Completed", count: stats.completed },
    { id: "Action required", label: "Action required", count: stats.actionRequired },
    { id: "QC error", label: "QC error", count: stats.qcError },
    { id: "Draft", label: "Draft", count: stats.draft },
  ];

  const mockImageColors = [
    "#991b1b",
    "#166534",
    "#93c5fd",
    "#171717",
    "#1e3a8a",
    "#e7dec8",
    "#1e293b",
    "#785338",
  ];

  const catalogColumns = [
    {
      key: "product",
      header: "PRODUCT",
      render: (_, p, index) => {
        const imgColor = mockImageColors[index % mockImageColors.length];
        return (
          <div className={styles.productCell}>
            <div className={styles.productImageWrap}>
              {p.image_url ? (
                <img
                  className={styles.productImage}
                  src={p.image_url}
                  alt={p.product_title || "product"}
                />
              ) : (
                <div
                  className={styles.colorBox}
                  style={{ backgroundColor: imgColor }}
                />
              )}
            </div>
            <div className={styles.productDetails}>
              <Link
                to={`/catalog/product?usku-id=${p.usku_id}${p.type_id ? `&type=${encodeURIComponent(p.type_id)}` : ""}${p.vertical ? `&vertical=${encodeURIComponent(p.vertical)}` : ""}`}
                className={styles.productSku}
                style={{
                  textDecoration: "none",
                  fontWeight: "bolder",
                }}
              >
                <span className={styles.productTitle}>
                  {p.product_title || "Untitled Product"}
                </span>
                <br />
                {p.sku_id || p.usku_id}
              </Link>
            </div>
          </div>
        );
      },
    },
    {
      key: "category",
      header: "CATEGORY",
      render: (_, p) => {
        const catLabel =
          p.type_name || snakeToPlainText(p.product_type) || "Kurta";
        return (
          <span className={styles.categoryTag} title={catLabel}>
            {catLabel}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "STATUS",
      render: (_, p) => {
        const statusLabel = snakeToPlainText(p.status) || "Draft";
        const isPaused = p.status?.toLowerCase() === "paused";
        return (
          <StatusBadge
            status={statusLabel}
            variant={isPaused ? "warning" : undefined}
            size="sm"
          />
        );
      },
    },
    {
      key: "compared_price",
      header: "COMPARED PRICE",
      render: (_, p) => (
        <span className={styles.cellText}>
          ₹{p.compared_price ? parseInt(p.compared_price).toLocaleString("en-IN") : "-"}
        </span>
      ),
    },
    {
      key: "price",
      header: "PRICE",
      render: (_, p) => (
        <span className={styles.cellText}>
          ₹{p.price ? parseInt(p.price).toLocaleString("en-IN") : "1,299"}
        </span>
      ),
    },
    {
      key: "purchasing_cost",
      header: "PURCHASING COST",
      render: (_, p) => (
        <span className={styles.cellText}>
          ₹
          {p.purchasing_cost
            ? parseInt(p.purchasing_cost).toLocaleString("en-IN")
            : "1,299"}
        </span>
      ),
    },
    {
      key: "updated_at",
      header: "UPDATED AT",
      sortable: true,
      render: (_, p, index) => (
        <span className={styles.cellText}>
          {p.updated_at
            ? new Date(p.updated_at).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : getMockDate(index)}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "CREATED AT",
      sortable: true,
      render: (_, p, index) => (
        <span className={styles.cellText}>
          {p.created_at
            ? new Date(p.created_at).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : getMockDate(index)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "ACTIONS",
      align: "center",
      render: (_, p) => (
        <div className={styles.actionsCell}>
          <Link
            to={`/catalog/product?usku-id=${p.usku_id}${p.type_id ? `&type=${encodeURIComponent(p.type_id)}` : ""}${p.vertical ? `&vertical=${encodeURIComponent(p.vertical)}` : ""}&edit=true`}
            className={styles.iconBtn}
            title="Edit"
          >
            <EditIcon />
          </Link>
          <button
            className={styles.iconBtn}
            onClick={(e) => {
              e.preventDefault();
              openSingleDeleteModal(p);
            }}
            title="Delete"
          >
            <TrashIcon />
          </button>

          <button
            className={`${styles.syncProduct} ${styles.iconBtn}`}
            style={{ anchorName: `--${p.usku_id}` }}
            onClick={() =>
              setShowProductSync((prev) =>
                prev == null || prev != p.usku_id ? p.usku_id : null
              )
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="1 1 18 18"
              height="18px"
              width="18px"
              strokeWidth={2}
            >
              <path d="M6.73,17.02q-1.54,0-2.63-1.09T3.02,13.29q0-0.73 0.28-1.42t0.8-1.21L6.85,7.92L7.92,8.98L5.17,11.73q-0.31,0.31-0.49,0.72T4.5,13.29q0,0.94 0.65,1.57T6.73,15.5q0.44,0 0.83-0.17t0.71-0.48l2.77-2.75l1.06,1.06L9.33,15.92q-0.52,0.54-1.2,0.82T6.73,17.02ZM8.56,12.5L7.5,11.44L11.44,7.5L12.5,8.56L8.56,12.5Zm4.58-0.42l-1.06-1.06l2.77-2.75q0.31-0.29 0.47-0.7t0.16-0.82q0-0.94-0.64-1.58T13.27,4.52q-0.44,0-0.83,0.16T11.73,5.15L8.98,7.92L7.92,6.85l2.75-2.77q0.52-0.54 1.21-0.81T13.29,3q1.54,0 2.61,1.08t1.07,2.65q0,0.73-0.27,1.41t-0.79,1.2l-2.77,2.75Z" />
            </svg>
          </button>

          {showProductSync == p.usku_id && (
            <ProductSync positionAnchor={`--${p.usku_id}`} />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.mainContainer}>
      {/* Top Banner / Actions Header (Simple, no dark background) */}
      <div className={styles.pageHeaderBanner}>
        <div className={styles.pageHeaderLeft}>
          <h1 className={styles.pageBannerTitle}>Catalog</h1>
          <p className={styles.pageBannerSubtitle}>
            Welcome back, Sarah. Here's a snapshot of your catalog activity
            across all marketplaces.
          </p>
        </div>
        <div className={styles.pageHeaderActions}>
          <Link
            to="/catalog/add-catalog"
            className={styles.btnSecondaryOutline}
          >
            <span className={styles.btnIcon}>+</span> Add single catalog
          </Link>
          <Link
            to="/catalog/add-bulk-catalog"
            className={styles.btnPrimarySolid}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Add catalog in bulk</span>
          </Link>
        </div>
      </div>

      <div className={styles.pageBody}>
        {/* Overview Header
        <h2 className={styles.overviewHeading}>Overview</h2> */}

        {/* Top Metric Cards */}
        <div className={styles.cards}>
          <div className={styles.card + " tiles"}>
            <div className={styles.cardTop}>
              <span className={styles.cardTitle}>Total uploads done</span>
              <div className={`${styles.cardIconBox} ${styles.iconBoxBlue}`}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
            </div>
            <div className={styles.cardValue}>{stats.total}</div>
          </div>

          <div className={styles.card + " tiles"}>
            <div className={styles.cardTop}>
              <span className={styles.cardTitle}>Pending uploads</span>
              <div className={`${styles.cardIconBox} ${styles.iconBoxPurple}`}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </div>
            </div>
            <div className={styles.cardValue}>{stats.pending}</div>
          </div>

          <div className={styles.card + " tiles"}>
            <div className={styles.cardTop}>
              <span className={styles.cardTitle}>Completed uploads</span>
              <div className={`${styles.cardIconBox} ${styles.iconBoxGreen}`}>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </div>
            </div>
            <div className={styles.cardValue}>{stats.completed}</div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <FilterToolbar
          className={styles.topNav}
          left={
            <>
              <FilterTabs
                variant="pill"
                size="md"
                activeColor="primary"
                tabs={tabs}
                activeTab={activeTab}
                onChange={(id) => {
                  setActiveTab(id);
                  setCurrentPage(1);
                }}
              />
              <div style={{ position: "relative", display: "inline-block" }}>
                <button
                  type="button"
                  className={styles.dropdownBtn}
                  onClick={() =>
                    setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                  }
                  style={{ paddingRight: "28px" }}
                >
                  {activeCategory === "All" ? "Category (All)" : activeCategory}
                </button>
                <svg
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#64748b",
                  }}
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>

                {isCategoryDropdownOpen && (
                  <div className={styles.customDropdownMenu}>
                    <div
                      className={styles.customDropdownItem}
                      onClick={() => {
                        setActiveCategory("All");
                        setCurrentPage(1);
                        setIsCategoryDropdownOpen(false);
                      }}
                    >
                      Category (All)
                    </div>
                    {uploadedCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className={styles.customDropdownItem}
                        onClick={() => {
                          setActiveCategory(cat.category);
                          setCurrentPage(1);
                          setIsCategoryDropdownOpen(false);
                        }}
                      >
                        {cat.category}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          }
          right={
            <>
              <SearchInput
                size="md"
                value={searchSku}
                onChange={(e) => {
                  setSearchSku(e.target.value);
                  setCurrentPage(1);
                }}
                onClear={() => {
                  setSearchSku("");
                  setCurrentPage(1);
                }}
                placeholder="Search by SKU ID"
                aria-label="Search by SKU ID"
                className={styles.catalogSearch}
              />
              <Button
                variant="secondary"
                size="md"
                leftIcon={<DownloadIcon />}
                onClick={handleExport}
              >
                Export
              </Button>
            </>
          }
        />

        {error && <div className={styles.errorState}>{error}</div>}

        {/* Unified DataTable with Selection Banner & Pagination */}
        <DataTable
          columns={catalogColumns}
          data={currentProducts}
          rowKey={(p, idx) => p.usku_id || idx}
          selectable
          selectedRowKeys={selectedProducts}
          allSelected={
            selectedProducts.length === filteredProducts.length &&
            filteredProducts.length > 0
          }
          onSelectRow={(id, row) => toggleSelect(row.usku_id)}
          onSelectAll={(checked) => toggleSelectAll(checked)}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          isLoading={loading}
          loadingMessage="Loading catalogs..."
          selectionBanner={
            selectedProducts.length > 0 ? (
              <div className={styles.selectionBar}>
                <div className={styles.selectionText}>
                  {selectedProducts.length} products selected
                </div>
                <div className={styles.selectionActions}>
                  <button
                    className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                    onClick={openBulkDeleteModal}
                  >
                    Delete
                  </button>
                  <button
                    id="syncProducts"
                    className={styles.actionBtn}
                    onClick={() =>
                      setShowProductSync((prev) =>
                        prev == null || prev != "syncProducts" ? "syncProducts" : null
                      )
                    }
                    style={{ anchorName: "--syncProducts" }}
                  >
                    Sync
                  </button>

                  {showProductSync == "syncProducts" && (
                    <SyncBulkProducts positionAnchor="--syncProducts" />
                  )}
                </div>
              </div>
            ) : null
          }
          emptyContent={
            <EmptyState
              size="compact"
              title="No products found"
              description="Try clearing your filters or search by a different SKU ID."
            />
          }
          footerContent={
            totalItems > 0 ? (
              <Pagination
                currentPage={currentPage}
                totalCount={totalItems}
                pageSize={rowsPerPage}
                pageSizeOptions={[10, 15, 20]}
                onPageChange={setCurrentPage}
                onPageSizeChange={(n) => {
                  setRowsPerPage(n);
                  setCurrentPage(1);
                }}
              />
            ) : null
          }
        />
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        title={
          deleteModal.target?.type === "bulk"
            ? `Delete ${deleteModal.target.count} products?`
            : `Delete "${deleteModal.target?.product?.product_title || deleteModal.target?.product?.usku_id}"?`
        }
        subtitle={
          deleteModal.target?.type === "bulk"
            ? "This will remove all selected products from your catalog listing."
            : `Unique SKU ID: ${deleteModal.target?.product?.usku_id}`
        }
        warningHighlight="Anything already deleted cannot be recovered."
        warningNote="This catalog item will be permanently deleted and removed from syncing across marketplaces."
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={deleteModal.isLoading}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
}


function ProductSync({positionAnchor}) {
  const platforms = [
    {label: "Shopify", platform: 'shopify', icon: ShopifyIcon},
    {label: "Flipkart", platform: 'flipkart', icon: FlipkartIcon},
    {label: "Amazon", platform: 'amazon', icon: AmazonIcon}
  ]


  return (
    <div className={styles.productSyncBox} style={{positionAnchor: positionAnchor}}>
      <h4>Sync product</h4>

      <div className={styles.platformsContainer}>
        {
          platforms.map((platform) => {
            return (
              <div class={styles.platform}>
                <div className={styles.leftSection}>
                  <img src={platform.icon} alt={platform.platform} />
                  <p>{platform.label}</p>
                </div>

                <div className={styles.rightSection}>
                  <Switch/>
                </div>
              </div>
            )
          })
        }
      </div>
    </div>
  )
}



function SyncBulkProducts({positionAnchor}) {
  const platforms = [
    {label: "Shopify", platform: 'shopify', icon: ShopifyIcon},
    {label: "Flipkart", platform: 'flipkart', icon: FlipkartIcon},
    {label: "Amazon", platform: 'amazon', icon: AmazonIcon}
  ]


  return (
    <div className={styles.productSyncBox} style={{positionAnchor: positionAnchor}}>
      <h4>Sync products</h4>

      <div className={styles.platformsContainer}>
        {
          platforms.map((platform) => {
            return (
              <div class={styles.platform}>
                <div className={styles.leftSection}>
                  <img src={platform.icon} alt={platform.platform} />
                  <p>{platform.label}</p>
                </div>

                <div className={styles.rightSection}>
                  <Switch/>
                </div>
              </div>
            )
          })
        }
      </div>
    </div>
  )
}