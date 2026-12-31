import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "./Catalog.module.css";
import {
  Button,
  SearchInput,
  Pagination,
  PageHeader,
  StatsGrid,
  StatsCard,
  FilterTabs,
  StatusBadge,
  EmptyState,
  LoadingState,
  FilterToolbar,
} from "../../../shared/design-system";
import {
  getProducts,
  deleteProduct,
  getUploadedCategories,
  getProductCounts,
} from "../api/productService";
import DeleteConfirmModal from "../components/DeleteConfirmModal";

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

/**
 * CatalogPage — Main product catalog listing, filtering, metrics, and management.
 */
export default function CatalogPage() {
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

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    target: null,
    isLoading: false,
    error: "",
  });

  useEffect(() => {
    fetchCatalogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const toggleSelectAll = (e) => {
    if (e.target.checked) {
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

  const getMockDate = (index) => {
    const dates = [
      "Fri, Sep 12 2026",
      "Thu, Sep 11 2026",
      "Wed, Sep 10 2026",
      "Tue, Sep 9 2026",
    ];
    return dates[index % dates.length];
  };

  const formatStatusText = (statusStr) =>
    snakeToPlainText(statusStr) || "Draft";

  const filteredProducts = products.filter((p) => {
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

  const totalItems = paginationData.totalItems;

  const currentProducts = filteredProducts;

  const tabs = [
    { id: "All", label: "All", count: stats.total },
    { id: "Pending", label: "Pending", count: stats.pending },
    { id: "Completed", label: "Completed", count: stats.completed },
    { id: "Action required", label: "Action required", count: stats.actionRequired },
    { id: "QC error", label: "QC error", count: stats.qcError },
    { id: "Draft", label: "Draft", count: stats.draft },
  ];

  return (
    <div className={styles.mainContainer}>
      <div className={styles.pageHeaderBanner}>
        <PageHeader
          title="Catalog"
          subtitle="Welcome back, Sarah. Here's a snapshot of your catalog activity across all marketplaces."
          actions={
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
          }
        />
      </div>

      <div className={styles.pageBody}>
        <h2 className={styles.overviewHeading}>Overview</h2>

        <div className={styles.cards}>
          <StatsGrid columns={3}>
            <StatsCard
              label="Total uploads done"
              value={stats.total}
              iconVariant="blue"
              icon={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              }
            />
            <StatsCard
              label="Pending uploads"
              value={stats.pending}
              iconVariant="purple"
              icon={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              }
            />
            <StatsCard
              label="Completed uploads"
              value={stats.completed}
              iconVariant="green"
              icon={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              }
            />
          </StatsGrid>
        </div>

        <FilterToolbar
          className={styles.topNav}
          left={
            <div className={styles.tabs}>
              <FilterTabs
                variant="pill"
                size="sm"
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
            </div>
          }
          right={
            <div className={styles.filtersRight}>
            <SearchInput
              size="sm"
              placeholder="Search by SKU ID"
              value={searchSku}
              onChange={(e) => {
                setSearchSku(e.target.value);
                setCurrentPage(1);
              }}
              onClear={() => {
                setSearchSku("");
                setCurrentPage(1);
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              className={styles.exportBtn}
              leftIcon={<DownloadIcon />}
            >
              Export
            </Button>
            </div>
          }
        />

        {error && <div className={styles.errorState}>{error}</div>}

        <div className={styles.tableWrapper}>
          {selectedProducts.length > 0 && (
            <div className={styles.selectionBar}>
              <div className={styles.selectionText}>
                {selectedProducts.length} products selected
              </div>
              <div className={styles.selectionActions}>
                <Button variant="secondary" size="sm">Activate</Button>
                <Button variant="secondary" size="sm">Pause</Button>
                <Button variant="secondary" size="sm">Assign category</Button>
                <Button
                  variant="danger-outline"
                  size="sm"
                  onClick={openBulkDeleteModal}
                >
                  Delete
                </Button>
              </div>
            </div>
          )}

          <div
            className={`${styles.listHeader} ${selectedProducts.length > 0 ? styles.listHeaderWithSelection : ""}`}
          >
            <div className={styles.checkboxCell}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={
                  selectedProducts.length === filteredProducts.length &&
                  filteredProducts.length > 0
                }
                onChange={toggleSelectAll}
              />
            </div>
            <div>PRODUCT</div>
            <div>CATEGORY</div>
            <div>STATUS</div>
            <div>COMPARED PRICE</div>
            <div>PRICE</div>
            <div>PURCHASING COST</div>
            <div className={styles.headerSortable}>
              <span>UPDATED AT</span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="#9ca3af"
                stroke="#9ca3af"
                strokeWidth="1"
              >
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </div>
            <div className={styles.headerSortable}>
              <span>CREATED AT</span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="#9ca3af"
                stroke="#9ca3af"
                strokeWidth="1"
              >
                <path d="M7 10l5 5 5-5z" />
              </svg>
            </div>
            <div style={{ textAlign: "right" }}>ACTIONS</div>
          </div>

          {loading ? (
            <LoadingState type="skeletonTable" rows={6} columns={8} />
          ) : products.length === 0 ? (
            <EmptyState
              size="normal"
              title="No products found"
              description="No catalogs match your active filters or search query."
            />
          ) : (
            <div className={styles.list}>
              {currentProducts.map((p, index) => {
                const isSelected = selectedProducts.includes(p.usku_id);
                const statusText = formatStatusText(p.status);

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
                const imgColor =
                  mockImageColors[index % mockImageColors.length];

                return (
                  <div
                    className={`${styles.listItem} ${isSelected ? styles.listItemSelected : ""}`}
                    key={p.usku_id || index}
                  >
                    <div className={styles.checkboxCell}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={isSelected}
                        onChange={() => toggleSelect(p.usku_id)}
                      />
                    </div>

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
                          ></div>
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

                    <div className={styles.cellText}>
                      <span
                        className={styles.categoryTag}
                        title={
                          p.type_name ||
                          snakeToPlainText(p.product_type) ||
                          "Kurta"
                        }
                      >
                        {p.type_name ||
                          snakeToPlainText(p.product_type) ||
                          "Kurta"}
                      </span>
                    </div>

                    <div>
                      <StatusBadge status={statusText} size="sm" />
                    </div>

                    <div className={styles.cellText}>
                      ₹
                      {p.compared_price
                        ? parseInt(p.compared_price).toLocaleString("en-IN")
                        : "-"}
                    </div>

                    <div className={styles.cellText}>
                      ₹
                      {p.price
                        ? parseInt(p.price).toLocaleString("en-IN")
                        : "1,299"}
                    </div>

                    <div className={styles.cellText}>
                      ₹
                      {p.purchasing_cost
                        ? parseInt(p.purchasing_cost).toLocaleString("en-IN")
                        : "1,299"}
                    </div>

                    <div className={styles.cellText}>
                      {p.updated_at
                        ? new Date(p.updated_at).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : getMockDate(index)}
                    </div>

                    <div className={styles.cellText}>
                      {p.created_at
                        ? new Date(p.created_at).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : getMockDate(index)}
                    </div>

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
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {totalItems > 0 && (
          <div className={styles.footer}>
            <Pagination
              currentPage={currentPage}
              totalCount={totalItems}
              pageSize={rowsPerPage}
              pageSizeOptions={[10, 15, 20]}
              onPageChange={(page) => setCurrentPage(page)}
              onPageSizeChange={(newSize) => {
                setRowsPerPage(newSize);
                setCurrentPage(1);
              }}
              showTotal={true}
              showPageSizeSelector={true}
              className={styles.catalogPagination}
            />
          </div>
        )}
      </div>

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
