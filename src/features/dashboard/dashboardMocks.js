export const OVERVIEW_TABS = [
  "Overview",
  "Sales",
  "Fulfillment",
  "Customers",
  "Marketing",
];

export const MOCK_KPI_BY_TAB = {
  0: {
    revenue: { value: "₹18.4L", change: 14.2, unit: "%" },
    orders: { value: "3,842", change: 9.8, unit: "%" },
    avgOrderValue: { value: "₹1,479", change: -1.3, unit: "%" },
    conversionRate: { value: "3.6%", change: 0.4, unit: "pp" },
    activeListings: { value: "12,480", change: 320, unit: "" },
    returnRate: { value: "4.1%", change: 0.6, unit: "pp", isNegative: true },
  },
  1: {
    revenue: { value: "₹12.1L", change: 8.5, unit: "%" },
    orders: { value: "2,610", change: 5.2, unit: "%" },
    avgOrderValue: { value: "₹1,320", change: 2.1, unit: "%" },
    conversionRate: { value: "4.2%", change: 0.8, unit: "pp" },
    activeListings: { value: "11,900", change: 210, unit: "" },
    returnRate: { value: "3.8%", change: -0.2, unit: "pp", isNegative: true },
  },
  2: {
    revenue: { value: "₹5.9L", change: -3.0, unit: "%" },
    orders: { value: "1,190", change: -2.4, unit: "%" },
    avgOrderValue: { value: "₹1,495", change: 0.5, unit: "%" },
    conversionRate: { value: "2.9%", change: -0.3, unit: "pp" },
    activeListings: { value: "9,800", change: -140, unit: "" },
    returnRate: { value: "5.2%", change: 0.9, unit: "pp", isNegative: true },
  },
  3: {
    revenue: { value: "₹8.2L", change: 11.0, unit: "%" },
    orders: { value: "3,100", change: 7.3, unit: "%" },
    avgOrderValue: { value: "₹1,560", change: 3.2, unit: "%" },
    conversionRate: { value: "5.1%", change: 1.2, unit: "pp" },
    activeListings: { value: "13,200", change: 560, unit: "" },
    returnRate: { value: "3.2%", change: -0.8, unit: "pp", isNegative: true },
  },
  4: {
    revenue: { value: "₹22.7L", change: 18.6, unit: "%" },
    orders: { value: "4,520", change: 14.1, unit: "%" },
    avgOrderValue: { value: "₹1,612", change: 4.5, unit: "%" },
    conversionRate: { value: "6.3%", change: 2.0, unit: "pp" },
    activeListings: { value: "14,800", change: 980, unit: "" },
    returnRate: { value: "2.8%", change: -1.1, unit: "pp", isNegative: true },
  },
};

export const REVENUE_TREND_DATA = [
  { week: "Wk 1", revenue: 180000 },
  { week: "Wk 2", revenue: 235000 },
  { week: "Wk 3", revenue: 260000 },
  { week: "Wk 4", revenue: 300000 },
  { week: "Wk 5", revenue: 350000 },
  { week: "Wk 6", revenue: 355000 },
];

export const FULFILLMENT_FUNNEL_DATA = [
  { label: "Placed", value: 3842, isReturn: false },
  { label: "Confirmed", value: 3790, isReturn: false },
  { label: "Packed", value: 3650, isReturn: false },
  { label: "Shipped", value: 3502, isReturn: false },
  { label: "Delivered", value: 3298, isReturn: false },
  { label: "Returned", value: 158, isReturn: true },
];

export const MARKETPLACE_DATA = [
  { name: "Amazon", colour: "#f97316", orders: 1204, revenue: "₹6,12,400", rate: "3.2%", growth: 11, status: "Healthy" },
  { name: "Flipkart", colour: "#2563eb", orders: 892, revenue: "₹4,20,100", rate: "4.8%", growth: 6, status: "Healthy" },
  { name: "Myntra", colour: "#ec4899", orders: 654, revenue: "₹3,10,900", rate: "5.1%", growth: -2, status: "Watch" },
  { name: "Website", colour: "#10b981", orders: 512, revenue: "₹2,45,600", rate: "2.9%", growth: 18, status: "Healthy" },
  { name: "Meesho", colour: "#a855f7", orders: 398, revenue: "₹98,200", rate: "6.4%", growth: -4, status: "At risk" },
  { name: "Ajio", colour: "#e11d48", orders: 182, revenue: "₹1,55,100", rate: "3.7%", growth: 9, status: "Healthy" },
];

export const RECENT_ORDERS = [
  { id: "#ORD-86421", customer: "Priya Sharma", channel: "Amazon", channelColor: "#f97316", amount: "₹2,399", status: "Shipped" },
  { id: "#ORD-86420", customer: "Rahul Verma", channel: "Myntra", channelColor: "#ec4899", amount: "₹1,599", status: "Processing" },
  { id: "#ORD-86419", customer: "Sana Khan", channel: "Flipkart", channelColor: "#2563eb", amount: "₹4,120", status: "Delivered" },
  { id: "#ORD-86418", customer: "Amit Joshi", channel: "Website", channelColor: "#10b981", amount: "₹899", status: "Returned" },
  { id: "#ORD-86417", customer: "Neha Gupta", channel: "Meesho", channelColor: "#a855f7", amount: "₹1,240", status: "Cancelled" },
];

export const INVENTORY_ALERTS = [
  { name: "Cotton kurta set — M", detail: "3 units left", severity: "Critical", thumbBg: "#d7cdcc" },
  { name: "Sneaker white — UK 9", detail: "0 units left", severity: "Out of stock", thumbBg: "#1e293b" },
  { name: "Zipper jacket — Navy, M", detail: "8 units left", severity: "Reorder", thumbBg: "#334155" },
  { name: "Denim jacket — 32", detail: "12 units left", severity: "Reorder", thumbBg: "#1e293b" },
];

export const TOP_PRODUCTS = [
  { name: "Zipper jacket", sold: 60, stock: 153, price: "₹1,599", thumbBg: "#1e293b" },
  { name: "Cotton kurta set", sold: 48, stock: 3, price: "₹899", thumbBg: "#d7cdcc" },
  { name: "Denim jacket", sold: 31, stock: 44, price: "₹1,299", thumbBg: "#1e293b" },
  { name: "Running shoes", sold: 27, stock: 60, price: "₹2,199", thumbBg: "#0f172a" },
];

export const ACTIVITY_FEED = [
  { text: "Inventory synced across 7 marketplaces", time: "5 min ago", colour: "#2563eb" },
  { text: "New return request — Order #88418", time: "20 min ago", colour: "#f59e0b" },
  { text: "Price updated for 12 SKUs on Amazon", time: "1 hr ago", colour: "#2563eb" },
  { text: "Low stock alert — Cotton kurta set", time: "2 hr ago", colour: "#f59e0b" },
  { text: "Payout of ₹4,82,100 processed", time: "4 hr ago", colour: "#16a34a" },
];

export function severityColor(severity) {
  if (severity === "Critical" || severity === "Out of stock") return "#dc2626";
  if (severity === "Reorder") return "#d97706";
  return "#64748b";
}

export function mpStatusColor(status) {
  if (status === "Healthy") return "#16a34a";
  if (status === "Watch") return "#d97706";
  if (status === "At risk") return "#dc2626";
  return "#64748b";
}
