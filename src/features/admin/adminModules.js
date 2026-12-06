export const adminModules = [
  { path: "orders", label: "Orders", icon: "bag", summary: "View and manage customer orders." },
  { path: "after-sales", label: "After-Sales", icon: "receiptLong", summary: "Handle customer returns, refunds, and cancellations." },
  { path: "products-promotions", label: "Products & Promotions", icon: "gift", summary: "Manage the catalogue, promotions, and discount codes." },
  { path: "inventory", label: "Inventory", icon: "inventory2", summary: "Review stock levels and inventory movements." },
  { to: "/admin/finance", label: "Finance", icon: "barChart" },
  { path: "staff-roles", label: "Staff & Roles", icon: "shield", summary: "Manage staff accounts and role assignments." },
  { path: "settings", label: "Settings", icon: "settings", summary: "Manage store-wide settings." },
];
