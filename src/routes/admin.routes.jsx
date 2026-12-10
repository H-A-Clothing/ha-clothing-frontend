// Admin console and finance routes.
import ExpensePage from "../features/finance/pages/ExpensePage";
import ExpenseEditorPage from "../features/finance/pages/ExpenseEditorPage";
import ExpenseDetailsPage from "../features/finance/pages/ExpenseDetailsPage";
import ExpenseCategoriesPage from "../features/finance/pages/ExpenseCategoriesPage";
import ProductCostsPage from "../features/finance/pages/ProductCostsPage";
import ReportsPage from "../features/finance/pages/ReportsPage";
import FinanceLayout from "../components/layout/FinanceLayout";
import AuthScope from "../features/account/components/AuthScope";
import AdminShell from "../features/admin/components/AdminShell";
import AdminDashboard from "../features/admin/pages/AdminDashboard";
import AfterSalesPage from "../features/admin/after-sales/AfterSalesPage";
import AdminModulePage from "../features/admin/pages/AdminModulePage";
import CustomerInquiriesPage from "../features/admin/pages/CustomerInquiriesPage";
import AllOrders from "../features/admin/orders/AllOrders";
import OrderDetails from "../features/admin/orders/OrderDetails";
import { adminModules } from "../features/admin/adminModules";
import ProtectedRoute from "./ProtectedRoute";
import { Navigate, useParams } from "react-router-dom";
import "../features/product-admin/product-admin.css";
import "../features/finance/finance.css";
import CategoriesPage from "../features/product-admin/pages/CategoriesPage";
import ColorsPage from "../features/product-admin/pages/ColorsPage";
import ProductsPage from "../features/product-admin/pages/ProductsPage";
import ProductFormPage from "../features/product-admin/pages/ProductFormPage";
import StaffRolesPage from "../features/admin/pages/StaffRolesPage";
import AdminProfilePage from "../features/admin/pages/AdminProfilePage";
import InventoryPage from "../features/inventory/pages/InventoryPage";
import PromotionsPage from "../features/product-admin/pages/PromotionsPage";
import SystemSettingsPage from "../features/admin/pages/SystemSettingsPage";
import AuditLogPage from "../features/admin/pages/AuditLogPage";
import AnalyticsDashboardPage from "../features/admin/pages/AnalyticsDashboardPage";

function LegacyProductEditRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/products-promotions/products/${id}/edit`} replace />;
}

const productAdminPages = [
  {
    path: "products-promotions",
    children: [
      { index: true, element: <Navigate to="products" replace /> },
      {
        path: "products",
        children: [
          { index: true, element: <ProductsPage /> },
          { path: "new", element: <ProductFormPage /> },
          { path: ":id/edit", element: <ProductFormPage /> },
        ],
      },
      { path: "categories", element: <CategoriesPage /> },
      { path: "colors", element: <ColorsPage /> },
      { path: "promotions", element: <PromotionsPage /> },
    ],
  },
];

const M8_RBAC_PATHS = ["orders", "staff", "staff-roles", "profile"];
const IMPLEMENTED_MODULE_PATHS = [
  ...M8_RBAC_PATHS,
  "after-sales",
  "inventory",
  "analytics",
  "settings",
  "audit-logs",
  "inquiries",
];

const adminPages = [
  { index: true, element: <AdminDashboard /> },
  { path: "staff", element: <StaffRolesPage /> },
  { path: "staff-roles", element: <StaffRolesPage /> },
  { path: "profile", element: <AdminProfilePage /> },
  { path: "after-sales", element: <AfterSalesPage /> },
  { path: "analytics", element: <AnalyticsDashboardPage /> },
  { path: "settings", element: <SystemSettingsPage /> },
  { path: "audit-logs", element: <AuditLogPage /> },
  { path: "inquiries", element: <CustomerInquiriesPage /> },
  ...adminModules
    .filter(({ path, children }) => path && !IMPLEMENTED_MODULE_PATHS.includes(path) && !children)
    .map(({ path, label, summary }) => ({
      path,
      element: <AdminModulePage label={label} summary={summary} />,
    })),
];

const inventoryPages = [{
  path: "inventory",
  element: <InventoryPage />,
  children: [
    { index: true, element: <Navigate to="overview" replace /> },
    { path: "overview", element: null },
    { path: "movements", element: null },
    { path: "alerts", element: null },
    { path: "suppliers", element: null },
    { path: "purchase-orders", element: null },
    { path: "valuation", element: null },
  ],
}];

const orderPages = [{
  path: "orders",
  children: [
    { index: true, element: <AllOrders /> },
    { path: ":id", element: <OrderDetails /> },
  ],
}];

const financePages = [{
  path: "finance",
  element: <FinanceLayout />,
  children: [
    { index: true, element: <Navigate to="expenses" replace /> },
    { path: "expenses", element: <ExpensePage /> },
    { path: "expenses/new", element: <ExpenseEditorPage /> },
    { path: "expenses/categories", element: <ExpenseCategoriesPage /> },
    { path: "expenses/:id/edit", element: <ExpenseEditorPage editing /> },
    { path: "expenses/:id", element: <ExpenseDetailsPage /> },
    { path: "product-costs", element: <ProductCostsPage /> },
    { path: "reports", element: <ReportsPage /> },
  ],
}];

export const adminRoutes = [
  ...(import.meta.env.DEV ? [{
    path: "/admin/dashboard",
    lazy: () => import("../features/admin/components/AdminDashboardPreview"),
    children: [...adminPages, ...orderPages, ...productAdminPages, ...inventoryPages, ...financePages],
  }] : []),
  {
    path: "/admin",
    element: <AuthScope />,
    children: [
      {
        element: <ProtectedRoute roles={["admin", "inventory_manager"]}><AdminShell /></ProtectedRoute>,
        children: [...adminPages, ...orderPages, ...productAdminPages, ...inventoryPages, ...financePages],
      },
    ],
  },
  {
    path: "/admin/products",
    children: [
      { index: true, element: <Navigate to="/admin/products-promotions/products" replace /> },
      { path: "new", element: <Navigate to="/admin/products-promotions/products/new" replace /> },
      { path: ":id/edit", element: <LegacyProductEditRedirect /> },
      { path: "categories", element: <Navigate to="/admin/products-promotions/categories" replace /> },
      { path: "colors", element: <Navigate to="/admin/products-promotions/colors" replace /> },
    ],
  },
];
