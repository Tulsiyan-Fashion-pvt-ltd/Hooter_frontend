/**
 * Hooter Sidebar Navigation Metadata
 * Decoupled navigation structure separating menu hierarchy from UI rendering logic.
 */

export const NAVIGATION_ITEMS = [
  {
    id: 'Home',
    label: 'Home',
    path: '/',
    dataItem: 'Home',
  },
  {
    id: 'Catalog',
    label: 'Catalog',
    path: '/catalog',
    dataItem: 'Catalog',
  },
  {
    id: 'Inventory',
    label: 'Inventory',
    path: '/inventory',
    dataItem: 'Inventory',
    children: [
      { label: 'Stocks', path: '/inventory/stock' },
      { label: 'Inwards', path: '/inventory/inward' },
      { label: 'GRN', path: '/inventory/grn' },
    ],
  },
  {
    id: 'Order',
    label: 'Order',
    path: '/orders',
    dataItem: 'Order',
  },
  {
    id: 'Shipping',
    label: 'Shipping',
    path: '/shipping',
    dataItem: 'Shipping',
  },
  {
    id: 'Payments',
    label: 'Payments',
    path: '/payments',
    dataItem: 'Payments',
  },
  {
    id: 'Stats',
    label: 'Stats',
    path: '/stats',
    dataItem: 'Stats',
  },
  {
    id: 'Integrations',
    label: 'Integrations',
    path: '/integrations',
    dataItem: 'Integrations',
  },
];

export default NAVIGATION_ITEMS;
