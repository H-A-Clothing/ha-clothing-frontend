import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import styles from "./AdminShell.module.css";

export default function AdminShell({ dashboardPath }) {
  const { pathname } = useLocation();
  const productAdminPath = `${dashboardPath ?? "/admin"}/products-promotions`;
  const financePath = `${dashboardPath ?? "/admin"}/finance`;
  const isProductAdminPage = pathname.startsWith(`${productAdminPath}/`);
  const isFinancePage = pathname.startsWith(`${financePath}/`);

  return (
    <div className={styles.shell}>
      <AdminSidebar dashboardPath={dashboardPath} />
      <div className={styles.workspace}>
        <header className={styles.topbar}>Admin Console</header>
        <main className={`${styles.content} ${isProductAdminPage || isFinancePage ? styles.contentProductAdmin : ""}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
