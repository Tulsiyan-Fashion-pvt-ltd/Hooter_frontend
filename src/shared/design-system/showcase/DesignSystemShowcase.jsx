import React, { useState } from 'react';
import styles from './DesignSystemShowcase.module.css';
import {
  Button,
  Input,
  Select,
  SearchInput,
  Badge,
  Card,
  DataTable,
  Modal,
  Drawer,
  EmptyState,
  LoadingState,
  Spinner,
  Skeleton,
  Pagination,
  Toast,
  PageHeader,
  StatsCard,
  StatsGrid,
  FilterToolbar,
  FilterTabs,
  StatusBadge,
} from '../index';

export const DesignSystemShowcase = () => {
  const [inputText, setInputText] = useState('');
  const [selectValue, setSelectValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [inputHasError, setInputHasError] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSize, setModalSize] = useState('md');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerSide, setDrawerSide] = useState('right');

  const [activeToast, setActiveToast] = useState({
    visible: false,
    message: '',
    type: 'success',
  });

  const showToast = (message, type) => {
    setActiveToast({ visible: true, message, type });
  };

  const [tableDensity, setTableDensity] = useState('normal');
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState(false);
  const [sortColumn, setSortColumn] = useState('id');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [activeFilterTab, setActiveFilterTab] = useState('all');
  const [activeUnderlineTab, setActiveUnderlineTab] = useState('orders');
  const [filterSearch, setFilterSearch] = useState('');

  const mockData = [
    { id: 'ORD-1092', customer: 'Rahul Sharma', amount: '₹3,450', status: 'Delivered', channel: 'Shopify', date: '2026-03-28' },
    { id: 'ORD-1093', customer: 'Pooja Verma', amount: '₹1,299', status: 'In Transit', channel: 'Amazon', date: '2026-03-29' },
    { id: 'ORD-1094', customer: 'Amit Patel', amount: '₹8,990', status: 'Pending', channel: 'Flipkart', date: '2026-03-29' },
    { id: 'ORD-1095', customer: 'Ananya Roy', amount: '₹550', status: 'Cancelled', channel: 'Myntra', date: '2026-03-30' },
    { id: 'ORD-1096', customer: 'Vikram Singh', amount: '₹12,499', status: 'Delivered', channel: 'Direct', date: '2026-03-30' },
  ];

  const handleSort = (key) => {
    if (sortColumn === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(mockData.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const tableColumns = [
    {
      key: 'id',
      header: 'Order ID',
      sortable: true,
      render: (row) => <strong style={{ color: 'var(--color-primary-600)' }}>{row.id}</strong>,
    },
    {
      key: 'customer',
      header: 'Customer',
      sortable: true,
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      align: 'right',
    },
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      render: (row) => {
        let tone = 'neutral';
        if (row.status === 'Delivered') tone = 'success';
        if (row.status === 'In Transit') tone = 'info';
        if (row.status === 'Pending') tone = 'warning';
        if (row.status === 'Cancelled') tone = 'danger';
        return <Badge tone={tone} dot>{row.status}</Badge>;
      },
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (row) => <Badge variant="outline" tone="neutral">{row.channel}</Badge>,
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'center',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => showToast(`Viewing details for ${row.id}`, 'info')}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Toast
        visible={activeToast.visible}
        message={activeToast.message}
        type={activeToast.type}
        onClose={() => setActiveToast((t) => ({ ...t, visible: false }))}
      />

      <header className={styles.header}>
        <h1 className={styles.title}>Hooter Design System Showcase</h1>
        <p className={styles.subtitle}>
          Phase 1 component and token catalog demonstrating all 13 domain-agnostic UI primitives,
          variants, interactive states, and design tokens built for the Hooter enterprise platform.
        </p>

        <nav className={styles.quickNav} aria-label="Component Navigation">
          <a href="#tokens" className={styles.quickNavLink}>Tokens</a>
          <a href="#buttons" className={styles.quickNavLink}>1. Button</a>
          <a href="#inputs" className={styles.quickNavLink}>2. Input</a>
          <a href="#selects" className={styles.quickNavLink}>3. Select</a>
          <a href="#search" className={styles.quickNavLink}>4. SearchInput</a>
          <a href="#badges" className={styles.quickNavLink}>5. Badge</a>
          <a href="#cards" className={styles.quickNavLink}>6. Card</a>
          <a href="#datatable" className={styles.quickNavLink}>7. DataTable</a>
          <a href="#modal" className={styles.quickNavLink}>8. Modal</a>
          <a href="#drawer" className={styles.quickNavLink}>9. Drawer</a>
          <a href="#empty" className={styles.quickNavLink}>10. EmptyState</a>
          <a href="#loading" className={styles.quickNavLink}>11. LoadingState</a>
          <a href="#pagination" className={styles.quickNavLink}>12. Pagination</a>
          <a href="#toast" className={styles.quickNavLink}>13. Toast</a>
          <a href="#pageheader" className={styles.quickNavLink}>14. PageHeader</a>
          <a href="#statscard" className={styles.quickNavLink}>15. StatsCard & Grid</a>
          <a href="#filtertabs" className={styles.quickNavLink}>16. FilterToolbar & Tabs</a>
          <a href="#statusbadge" className={styles.quickNavLink}>17. StatusBadge</a>
        </nav>
      </header>

      <section id="tokens" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          Design Tokens Overview
          <span className={styles.sectionBadge}>CSS Custom Properties</span>
        </h2>
        <p className={styles.sectionDesc}>
          Tokenized palette preserving Hooter enterprise blue (#2563eb), neutrals, status tokens, and typography.
        </p>

        <div className={styles.tokenChipGrid}>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-primary-600)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Primary 600</div>
              <div className={styles.colorHex}>#2563eb</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-primary-700)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Primary 700</div>
              <div className={styles.colorHex}>#1d4ed8</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-success)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Success</div>
              <div className={styles.colorHex}>#16a34a</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-warning)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Warning</div>
              <div className={styles.colorHex}>#d97706</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-danger)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Danger</div>
              <div className={styles.colorHex}>#dc2626</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-info)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Info</div>
              <div className={styles.colorHex}>#0284c7</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-neutral-800)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Neutral 800</div>
              <div className={styles.colorHex}>#1e293b</div>
            </div>
          </div>
          <div className={styles.colorChip}>
            <div className={styles.colorSwatch} style={{ background: 'var(--color-surface-subtle)' }} />
            <div className={styles.colorInfo}>
              <div className={styles.colorName}>Surface Subtle</div>
              <div className={styles.colorHex}>#f8fafc</div>
            </div>
          </div>
        </div>
      </section>

      <section id="buttons" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          1. Button
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Interactive buttons supporting 6 variants, 3 sizes, loading state with spinner, disabled state, icons, and pill shape.
        </p>

        <div className={styles.grid}>
          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Variants</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="pill">Pill</Button>
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Sizes</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Button size="sm">Small (sm)</Button>
              <Button size="md">Medium (md)</Button>
              <Button size="lg">Large (lg)</Button>
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>States & Icons</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Button isLoading>Saving...</Button>
              <Button disabled>Disabled</Button>
              <Button
                leftIcon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                }
              >
                Add Product
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="inputs" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          2. Input
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Standard and filled text inputs with label, helper, validation error, required asterisk, and prefix/suffix slots.
        </p>

        <div className={styles.grid2Col}>
          <div className={styles.demoBox}>
            <div className={styles.columnStack}>
              <Input
                label="Product SKU"
                required
                placeholder="e.g. TSH-BLU-001"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                helperText="Enter the unique warehouse SKU code"
              />

              <Input
                label="Unit Price (INR)"
                placeholder="0.00"
                prefixIcon={<span style={{ fontSize: '13px', fontWeight: 600 }}>₹</span>}
                suffixIcon={<span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>INR</span>}
              />

              <Input
                label="Disabled Field"
                placeholder="Cannot edit system ID"
                disabled
                defaultValue="SYS-AUTOGEN-9921"
              />
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.columnStack}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Toggle Error Demo:</span>
                <Button size="sm" variant="outline" onClick={() => setInputHasError(!inputHasError)}>
                  {inputHasError ? 'Clear Error' : 'Trigger Error'}
                </Button>
              </div>

              <Input
                label="Warehouse Location"
                required
                placeholder="e.g. WH-BOM-02"
                error={inputHasError ? 'Warehouse BOM-02 is currently at maximum capacity' : null}
                helperText={!inputHasError ? 'Select an active fulfillment center' : null}
              />

              <Input
                label="Filled Variant"
                variant="filled"
                placeholder="Filled background style"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="selects" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          3. Select
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Custom-styled native select with chevron, accessible label/error binding, and options support.
        </p>

        <div className={styles.grid2Col}>
          <div className={styles.demoBox}>
            <div className={styles.columnStack}>
              <Select
                label="Fulfillment Channel"
                required
                placeholder="Choose sales channel"
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                options={[
                  { value: 'shopify', label: 'Shopify Store' },
                  { value: 'amazon', label: 'Amazon India (FBA)' },
                  { value: 'flipkart', label: 'Flipkart Smart' },
                  { value: 'myntra', label: 'Myntra PPMP' },
                ]}
                helperText="Channel dictates tax invoice format"
              />
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.columnStack}>
              <Select
                label="Return Classification"
                error="Classification required for QC processing"
                options={['Damaged in Transit', 'Wrong Item Sent', 'Defective Product', 'Customer Remorse']}
              />

              <Select
                label="Disabled Selector"
                disabled
                options={['System Locked Tier']}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="search" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          4. SearchInput
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Dedicated search bar with built-in debounce, magnifying icon, clear button, and shortcut badge.
        </p>

        <div className={styles.demoBox}>
          <div className={styles.columnStack}>
            <SearchInput
              size="md"
              placeholder="Search orders by ID, AWB, or customer name..."
              value={searchValue}
              onChange={(val) => setSearchValue(val)}
              onSearch={(val) => showToast(`Executed search for: "${val}"`, 'info')}
              shortcutHint="⌘K"
            />
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Current debounced search query: <code>"{searchValue}"</code>
            </div>
          </div>
        </div>
      </section>

      <section id="badges" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          5. Badge
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Status and label badges with 6 semantic tones, 3 visual variants (subtle, solid, outline), and status pulse dots.
        </p>

        <div className={styles.grid}>
          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Subtle (Default)</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Badge tone="primary">Primary</Badge>
              <Badge tone="success" dot>Delivered</Badge>
              <Badge tone="warning" dot>Pending</Badge>
              <Badge tone="danger" dot>Cancelled</Badge>
              <Badge tone="info" dot>In Transit</Badge>
              <Badge tone="neutral">Draft</Badge>
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Solid</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Badge variant="solid" tone="primary">Active</Badge>
              <Badge variant="solid" tone="success">Verified</Badge>
              <Badge variant="solid" tone="warning">Hold</Badge>
              <Badge variant="solid" tone="danger">Alert</Badge>
              <Badge variant="solid" tone="info">Notice</Badge>
              <Badge variant="solid" tone="neutral">Archived</Badge>
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Outline</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Badge variant="outline" tone="primary">API Key</Badge>
              <Badge variant="outline" tone="success">GST Registered</Badge>
              <Badge variant="outline" tone="warning">Low Stock</Badge>
              <Badge variant="outline" tone="danger">RTO Risk</Badge>
            </div>
          </div>
        </div>
      </section>

      <section id="cards" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          6. Card
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Flexible surface container supporting standard, metric tiles (replaces legacy `.tiles`), panel, and interactive cards.
        </p>

        <div className={styles.grid}>
          <Card
            variant="metric"
            title="Total Revenue"
            subtitle="Current billing cycle"
            trend={{ direction: 'up', value: '+14.2% vs last month' }}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
          >
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              ₹24,85,600
            </div>
          </Card>

          <Card
            variant="metric"
            title="Active Shipments"
            subtitle="Across 4 3PL carriers"
            trend={{ direction: 'down', value: '-3.1% exceptions' }}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            }
          >
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--color-text-primary)' }}>
              1,429
            </div>
          </Card>

          <Card
            variant="interactive"
            title="Interactive Workspace"
            subtitle="Click to trigger card action"
            action={<Badge tone="primary">Explore</Badge>}
            onClick={() => showToast('Card clicked!', 'info')}
          >
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              Interactive cards have elevation hover transitions and keyboard accessibility.
            </p>
          </Card>
        </div>
      </section>

      <section id="datatable" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          7. DataTable
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Enterprise semantic table with sortable columns, row selection checkboxes, custom renderers, density toggles, and states.
        </p>

        <div className={styles.stateControls}>
          <span className={styles.stateLabel}>Density:</span>
          <Button
            size="sm"
            variant={tableDensity === 'compact' ? 'primary' : 'outline'}
            onClick={() => setTableDensity('compact')}
          >
            Compact
          </Button>
          <Button
            size="sm"
            variant={tableDensity === 'normal' ? 'primary' : 'outline'}
            onClick={() => setTableDensity('normal')}
          >
            Normal
          </Button>
          <Button
            size="sm"
            variant={tableDensity === 'comfortable' ? 'primary' : 'outline'}
            onClick={() => setTableDensity('comfortable')}
          >
            Comfortable
          </Button>

          <span className={styles.stateLabel} style={{ marginLeft: '12px' }}>Simulate:</span>
          <Button
            size="sm"
            variant={tableLoading ? 'secondary' : 'outline'}
            onClick={() => setTableLoading(!tableLoading)}
          >
            {tableLoading ? 'Show Data' : 'Loading Skeleton'}
          </Button>
          <Button
            size="sm"
            variant={tableError ? 'danger' : 'outline'}
            onClick={() => setTableError(!tableError)}
          >
            {tableError ? 'Clear Error' : 'Error State'}
          </Button>
        </div>

        <DataTable
          columns={tableColumns}
          data={mockData}
          keyField="id"
          density={tableDensity}
          isLoading={tableLoading}
          errorState={tableError ? 'Failed to synchronize live order feed' : null}
          onRetry={() => {
            setTableError(false);
            showToast('Retrying order sync...', 'info');
          }}
          selectable
          selectedRows={selectedIds}
          onSelectRow={handleSelectRow}
          onSelectAll={handleSelectAll}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
        />

        <div style={{ marginTop: 'var(--space-4)' }}>
          <Pagination
            currentPage={currentPage}
            totalPages={10}
            totalItems={48}
            itemsPerPage={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => setPageSize(size)}
          />
        </div>
      </section>

      <section id="modal" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          8. Modal
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Accessible dialog rendered via portal with backdrop blur, scroll locking, Escape key listener, and sizes.
        </p>

        <div className={styles.demoBox}>
          <div className={styles.demoBoxContent}>
            <Button onClick={() => { setModalSize('sm'); setIsModalOpen(true); }}>
              Open Small Modal
            </Button>
            <Button variant="secondary" onClick={() => { setModalSize('md'); setIsModalOpen(true); }}>
              Open Medium Modal
            </Button>
            <Button variant="outline" onClick={() => { setModalSize('lg'); setIsModalOpen(true); }}>
              Open Large Modal
            </Button>
          </div>
        </div>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          size={modalSize}
          title="Fulfillment Confirmation"
          description="Confirm dispatch details before generating courier shipping labels"
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setIsModalOpen(false);
                  showToast('Shipment manifest generated successfully!', 'success');
                }}
              >
                Confirm & Generate AWB
              </Button>
            </>
          }
        >
          <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6' }}>
            <p>
              You are about to dispatch <strong>5 selected orders</strong> via BlueDart Air Express.
              AWB numbers and shipping invoices will be automatically generated and attached to the customer profiles.
            </p>
            <div style={{ padding: 'var(--space-3)', background: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-md)' }}>
              <strong>Notice:</strong> High-value items over ₹5,000 will require OTP verification upon delivery.
            </div>
          </div>
        </Modal>
      </section>

      <section id="drawer" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          9. Drawer
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Slide-out sheet for inspection, side-by-side editing, or quick filters without losing background context.
        </p>

        <div className={styles.demoBox}>
          <div className={styles.demoBoxContent}>
            <Button onClick={() => { setDrawerSide('right'); setIsDrawerOpen(true); }}>
              Open Right Drawer
            </Button>
            <Button variant="secondary" onClick={() => { setDrawerSide('left'); setIsDrawerOpen(true); }}>
              Open Left Drawer
            </Button>
          </div>
        </div>

        <Drawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          side={drawerSide}
          size="md"
          title="Filter Orders & Shipments"
          description="Apply multi-attribute criteria to filter warehouse records"
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsDrawerOpen(false)}>
                Reset
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setIsDrawerOpen(false);
                  showToast('Filters applied to dataset', 'success');
                }}
              >
                Apply Filters
              </Button>
            </>
          }
        >
          <div className={styles.columnStack}>
            <Select
              label="Courier Partner"
              options={['All Carriers', 'BlueDart', 'Delhivery', 'DTDC', 'India Post']}
            />
            <Select
              label="Payment Method"
              options={['All Methods', 'Prepaid (Razorpay)', 'Prepaid (UPI)', 'Cash on Delivery (COD)']}
            />
            <Input
              label="Minimum Order Value"
              placeholder="0.00"
              prefixIcon={<span>₹</span>}
            />
          </div>
        </Drawer>
      </section>

      <section id="empty" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          10. EmptyState
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Consistent zero-data placeholder with contextual visual icon, title, description, and primary/secondary call to actions.
        </p>

        <div className={styles.demoBox}>
          <EmptyState
            title="No Return Requests Found"
            description="There are no pending customer returns or exchange requests awaiting warehouse inspection."
            primaryAction={
              <Button
                variant="primary"
                onClick={() => showToast('Manual return workflow initiated', 'info')}
              >
                Create Manual Return
              </Button>
            }
            secondaryAction={
              <Button
                variant="outline"
                onClick={() => showToast('Documentation opened', 'info')}
              >
                Read RMA Guide
              </Button>
            }
          />
        </div>
      </section>

      <section id="loading" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          11. LoadingState
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Shimmer skeletons for cards, tables, and standalone spinner indicators for asynchronous transitions.
        </p>

        <div className={styles.grid}>
          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Spinners</h3>
            </div>
            <div className={styles.demoBoxContent}>
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Skeleton Text & Badges</h3>
            </div>
            <div className={styles.columnStack}>
              <Skeleton width="60%" height="20px" />
              <Skeleton width="100%" height="14px" />
              <Skeleton width="80%" height="14px" />
            </div>
          </div>

          <div className={styles.demoBox}>
            <div className={styles.demoBoxHeader}>
              <h3 className={styles.demoBoxTitle}>Card Skeleton</h3>
            </div>
            <LoadingState type="skeletonCard" cards={1} />
          </div>
        </div>
      </section>

      <section id="pagination" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          12. Pagination
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Composable pagination component with Indian number formatting, page size selection, and responsive ellipsis math.
        </p>

        <div className={styles.demoBox}>
          <Pagination
            currentPage={currentPage}
            totalPages={12}
            totalItems={118}
            itemsPerPage={pageSize}
            pageSizeOptions={[5, 10, 25, 50]}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => setPageSize(size)}
          />
        </div>
      </section>

      <section id="toast" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          13. Toast
          <span className={styles.sectionBadge}>Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Non-blocking notification toast supporting semantic status tones (success, warning, error, info) and backward-compatible legacy tones ('green', 'yellow', 'red').
        </p>

        <div className={styles.demoBox}>
          <div className={styles.demoBoxContent}>
            <Button
              variant="outline"
              onClick={() => showToast('Inventory stock count synchronized!', 'success')}
            >
              Trigger Success Toast
            </Button>

            <Button
              variant="outline"
              onClick={() => showToast('Channel credentials expire in 3 days', 'warning')}
            >
              Trigger Warning Toast
            </Button>

            <Button
              variant="outline"
              onClick={() => showToast('Failed to connect to Delhivery API', 'error')}
            >
              Trigger Danger Toast
            </Button>

            <Button
              variant="outline"
              onClick={() => showToast('Legacy green toast format compatibility check', 'green')}
            >
              Legacy 'green' Type
            </Button>
          </div>
        </div>
      </section>

      <section id="pageheader" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          14. PageHeader
          <span className={styles.sectionBadge}>Composite Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Standardized page header unifying title, subtitle, optional metadata/timestamp, breadcrumbs, and right-hand action buttons across all modules.
        </p>

        <div className={styles.demoBox}>
          <PageHeader
            title="Shipments"
            subtitle="12,842 shipments across all connected couriers & marketplaces"
            meta="Updated 2 minutes ago"
            actions={
              <>
                <Button variant="secondary" size="sm">
                  Export
                </Button>
                <Button variant="primary" size="sm">
                  + Create shipment
                </Button>
              </>
            }
          />
        </div>
      </section>

      <section id="statscard" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          15. StatsCard & StatsGrid
          <span className={styles.sectionBadge}>Composite Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Unified metric cards standardizing 26px numbers, 13px labels, semantic subtext tones, and trend indicators in a responsive grid container.
        </p>

        <div className={styles.demoBox}>
          <StatsGrid columns={5} gap="md">
            <StatsCard
              label="Total orders"
              value="3,842"
              subtext="All stages"
              subType="neutral"
              icon={<span>📦</span>}
              iconVariant="blue"
            />
            <StatsCard
              label="Processing"
              value="84"
              subtext="Needs action"
              subType="warning"
              icon={<span>⏳</span>}
              iconVariant="amber"
            />
            <StatsCard
              label="Shipped"
              value="1,240"
              subtext="In transit"
              subType="info"
              icon={<span>🚚</span>}
              iconVariant="purple"
            />
            <StatsCard
              label="Delivered"
              value="7,608"
              subtext="Eligible for returns"
              subType="success"
              trend={{ value: '14.2%', direction: 'up', isPositive: true }}
              icon={<span>✓</span>}
              iconVariant="green"
            />
            <StatsCard
              label="Needs attention"
              value="12"
              subtext="Stock mismatch"
              subType="danger"
              trend={{ value: '0.6%', direction: 'down', isPositive: false }}
              icon={<span>⚠</span>}
              iconVariant="red"
            />
          </StatsGrid>
        </div>
      </section>

      <section id="filtertabs" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          16. FilterToolbar & FilterTabs
          <span className={styles.sectionBadge}>Composite Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Harmonized filter controls bar with pill tabs, count badges, and flat underline sub-navigation.
        </p>

        <div className={styles.demoBox} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
              Pill Tabs with FilterToolbar:
            </h4>
            <FilterToolbar
              left={
                <FilterTabs
                  tabs={[
                    { id: 'all', label: 'All', count: 3842 },
                    { id: 'processing', label: 'Processing', count: 84 },
                    { id: 'shipped', label: 'Shipped', count: 1240 },
                    { id: 'delivered', label: 'Delivered', count: 7608 },
                    { id: 'attention', label: 'Needs attention', count: 12 },
                  ]}
                  activeTab={activeFilterTab}
                  onChange={(tabId) => setActiveFilterTab(tabId)}
                  variant="pill"
                  activeColor="primary"
                />
              }
              right={
                <SearchInput
                  placeholder="Search order ID, customer or SKU"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  onClear={() => setFilterSearch('')}
                />
              }
            />
          </div>

          <div>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
              Underline Tabs Variant:
            </h4>
            <FilterTabs
              tabs={[
                { id: 'orders', label: 'Active Orders', count: 26 },
                { id: 'returns', label: 'Returns & RTO', count: 3 },
                { id: 'history', label: 'Fulfilled History' },
              ]}
              activeTab={activeUnderlineTab}
              onChange={(tabId) => setActiveUnderlineTab(tabId)}
              variant="underline"
            />
          </div>
        </div>
      </section>

      <section id="statusbadge" className={styles.section}>
        <h2 className={styles.sectionTitle}>
          17. StatusBadge
          <span className={styles.sectionBadge}>Composite Component</span>
        </h2>
        <p className={styles.sectionDesc}>
          Pre-configured status badges mapping business domain statuses to semantic tokens with 6px status indicator dots.
        </p>

        <div className={styles.demoBox}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <StatusBadge status="Delivered" />
            <StatusBadge status="Active" />
            <StatusBadge status="Processing" />
            <StatusBadge status="In Transit" />
            <StatusBadge status="Delayed" />
            <StatusBadge status="QC Error" />
            <StatusBadge status="SLA Breached" />
            <StatusBadge status="Out for Delivery" />
            <StatusBadge status="RTO Delivered" />
            <StatusBadge status="Draft" />
            <StatusBadge status="Delivered" dot={false} label="No Dot Variant" />
            <StatusBadge status="In Stock" size="sm" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default DesignSystemShowcase;
