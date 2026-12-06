import { Link } from "react-router-dom";
import Icon from "../../../components/Icon";
import styles from "./AdminDashboard.module.css";

export default function AdminDashboard() {
  return (
    <div className={styles.dashboard}>
      <h1>Dashboard</h1>
      <section aria-labelledby="admin-shortcuts">
        <h2 id="admin-shortcuts">Quick links</h2>
        <ul className={styles.shortcuts}>
          <li><Link to="/admin/finance"><Icon name="barChart" /> Finance Console</Link></li>
          <li><Link to="/admin/finance/expenses"><Icon name="receiptLong" /> Expenses</Link></li>
          <li><Link to="/admin/finance/reports"><Icon name="file" /> Finance reports</Link></li>
        </ul>
      </section>
      <section className={styles.overview} aria-labelledby="admin-overview">
        <h2 id="admin-overview">Store overview</h2>
        <p>Store-wide metrics are unavailable. View sales and profitability in Finance reports.</p>
      </section>
    </div>
  );
}
