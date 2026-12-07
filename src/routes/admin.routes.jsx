// Admin routes: M7 (Finance) + M8 (Analytics & System Administration).
import { Navigate } from "react-router-dom";
import ExpensePage from "../features/finance/pages/ExpensePage";
import ExpenseEditorPage from "../features/finance/pages/ExpenseEditorPage";
import ExpenseDetailsPage from "../features/finance/pages/ExpenseDetailsPage";
import ExpenseCategoriesPage from "../features/finance/pages/ExpenseCategoriesPage";
import FinanceLayout from "../components/layout/FinanceLayout";
import FinanceSection from "../features/finance/components/FinanceSection";

import ProtectedRoute from "./ProtectedRoute";
import AdminShell from "../features/admin/components/AdminShell";
import SystemSettingsPage from "../features/admin/pages/SystemSettingsPage";
import AuditLogPage from "../features/admin/pages/AuditLogPage";

export const adminRoutes = [
  // M7 – Financial management and reporting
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
      {
        path: "product-costs",
        element: <FinanceSection title="Product Costs" />,
      },
      { path: "reports", element: <FinanceSection title="Reports" /> },
      {
        path: "reconciliation",
        element: <FinanceSection title="Reconciliation" />,
      },
      { path: "settings", element: <FinanceSection title="Settings" /> },
    ],
  },

  // M8 – System Administration (Settings & Audit Logs)
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/settings" replace /> },
      { path: "settings", element: <SystemSettingsPage /> },
      { path: "audit-logs", element: <AuditLogPage /> },
    ],
  },
];
