export const adminModules = [
  { path: "orders", label: "Orders", icon: "bag" },
  { path: "after-sales", label: "After-Sales", icon: "receiptLong", summary: "Handle customer returns, refunds, and cancellations." },
  {
    path: "products-promotions",
    label: "Products & Promotions",
    icon: "gift",
    summary: "Manage the catalogue, promotions, and discount codes.",
    children: [
      { path: "products", label: "Products", icon: "bag" },
      { path: "categories", label: "Categories", icon: "grid" },
      { path: "colors", label: "Colours", icon: "leaf" },
      { path: "promotions", label: "Promotions", icon: "gift" },
    ],
  },
  {
    path: "inventory",
    label: "Inventory",
    icon: "inventory2",
    summary: "Review stock levels and inventory movements.",
    children: [
      { path: "overview", label: "Overview", icon: "gridView" },
      { path: "movements", label: "Stock Movements", icon: "clock" },
      { path: "alerts", label: "Low-Stock Alerts", icon: "info" },
      { path: "suppliers", label: "Suppliers", icon: "bag" },
      { path: "purchase-orders", label: "Purchase Orders", icon: "truck" },
      { path: "valuation", label: "Valuation Report", icon: "barChart" },
    ],
  },
  {
    path: "finance",
    label: "Finance",
    icon: "barChart",
    children: [
      { path: "expenses", label: "Expenses", icon: "receiptLong" },
      { path: "reports", label: "Reports", icon: "file" },
      { path: "product-costs", label: "Product Costs", icon: "inventory2" },
    ],
  },
  { path: "inquiries", label: "Customer Inquiries", icon: "receiptLong", summary: "Read and reply to customer contact inquiries." },
  { path: "staff-roles", label: "Staff & Roles", icon: "shield", summary: "Manage staff accounts and role assignments." },
  { path: "analytics", label: "Analytics", icon: "barChart", summary: "View store KPIs, sales trends, and top products." },
  { path: "settings", label: "Settings", icon: "settings", summary: "Manage store-wide settings." },
  { path: "audit-logs", label: "Audit Logs", icon: "file", summary: "Review administrative activity logs." },
];


