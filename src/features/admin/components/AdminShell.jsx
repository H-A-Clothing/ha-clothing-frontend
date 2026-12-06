import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import styles from "./AdminShell.module.css";

export default function AdminShell({ dashboardPath }) {
  return (
    <div className={styles.shell}>
      <AdminSidebar dashboardPath={dashboardPath} />
      <div className={styles.workspace}>
        <header className={styles.topbar}>Admin Console</header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
