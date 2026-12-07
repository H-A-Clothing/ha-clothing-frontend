// Admin console and finance routes.
import ExpensePage from "../features/finance/pages/ExpensePage";
import ExpenseEditorPage from "../features/finance/pages/ExpenseEditorPage";
import ExpenseDetailsPage from "../features/finance/pages/ExpenseDetailsPage";
import ExpenseCategoriesPage from "../features/finance/pages/ExpenseCategoriesPage";
import ProductCostsPage from "../features/finance/pages/ProductCostsPage";
import ReportsPage from "../features/finance/pages/ReportsPage";
import FinanceLayout from "../components/layout/FinanceLayout";
import FinanceSection from "../features/finance/components/FinanceSection";
import AuthScope from "../features/account/components/AuthScope";
import AdminShell from "../features/admin/components/AdminShell";
import AdminDashboard from "../features/admin/pages/AdminDashboard";
import AdminModulePage from "../features/admin/pages/AdminModulePage";
import AllOrders from "../features/admin/orders/AllOrders";
import OrderDetails from "../features/admin/orders/OrderDetails";
import { adminModules } from "../features/admin/adminModules";
import ProtectedRoute from "./ProtectedRoute";
import { Navigate, useParams } from "react-router-dom";
import "../features/product-admin/product-admin.css";
import CategoriesPage from "../features/product-admin/pages/CategoriesPage";
import ColorsPage from "../features/product-admin/pages/ColorsPage";
import ProductsPage from "../features/product-admin/pages/ProductsPage";
import ProductFormPage from "../features/product-admin/pages/ProductFormPage";
import SystemSettingsPage from "../features/admin/pages/SystemSettingsPage";
import AuditLogPage from "../features/admin/pages/AuditLogPage";

function LegacyProductEditRedirect() {
  const { id } = useParams();
  return (
    <Navigate to={`/admin/products-promotions/products/${id}/edit`} replace />
  );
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
    ],
  },
];

const M8_IMPLEMENTED_PATHS = ["orders", "settings", "audit-logs"];

const adminPages = [
  { index: true, element: <AdminDashboard /> },
  { path: "settings", element: <SystemSettingsPage /> },
  { path: "audit-logs", element: <AuditLogPage /> },
  ...adminModules
    .filter(
      ({ path, children }) =>
        path && !M8_IMPLEMENTED_PATHS.includes(path) && !children,
    )
    .map(({ path, label, summary }) => ({
      path,
      element: <AdminModulePage label={label} summary={summary} />,
    })),
];

const orderPages = [
  {
    path: "orders",
    children: [
      { index: true, element: <AllOrders /> },
      { path: ":id", element: <OrderDetails /> },
    ],
  },
];

export const adminRoutes = [
  ...(import.meta.env.DEV
    ? [
        {
          path: "/admin/dashboard",
          lazy: () =>
            import("../features/admin/components/AdminDashboardPreview"),
          children: [...adminPages, ...orderPages, ...productAdminPages],
        },
      ]
    : []),
  {
    path: "/admin",
    element: <AuthScope />,
    children: [
      {
        element: (
          <ProtectedRoute roles={["admin"]}>
            <AdminShell />
          </ProtectedRoute>
        ),
        children: [...adminPages, ...orderPages, ...productAdminPages],
      },
    ],
  },
  {
    path: "/admin/products",
    children: [
      {
        index: true,
        element: <Navigate to="/admin/products-promotions/products" replace />,
      },
      {
        path: "new",
        element: (
          <Navigate to="/admin/products-promotions/products/new" replace />
        ),
      },
      { path: ":id/edit", element: <LegacyProductEditRedirect /> },
      {
        path: "categories",
        element: (
          <Navigate to="/admin/products-promotions/categories" replace />
        ),
      },
      {
        path: "colors",
        element: <Navigate to="/admin/products-promotions/colors" replace />,
      },
    ],
  },
  {
    path: "/admin/finance",
    element: <FinanceLayout />,
    children: [
      { index: true, element: <FinanceSection title="Dashboard" /> },
      { path: "expenses", element: <ExpensePage /> },
      { path: "expenses/new", element: <ExpenseEditorPage /> },
      { path: "expenses/categories", element: <ExpenseCategoriesPage /> },
      { path: "expenses/:id/edit", element: <ExpenseEditorPage editing /> },
      { path: "expenses/:id", element: <ExpenseDetailsPage /> },
      { path: "product-costs", element: <ProductCostsPage /> },
      { path: "reports", element: <ReportsPage /> },
      {
        path: "reconciliation",
        element: <FinanceSection title="Reconciliation" />,
      },
      { path: "settings", element: <FinanceSection title="Settings" /> },
    ],
  },
];
