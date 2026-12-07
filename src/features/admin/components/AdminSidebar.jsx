import { NavLink } from "react-router-dom";
import Icon from "../../../components/Icon";
import { adminModules } from "../adminModules";
import styles from "./AdminSidebar.module.css";

export default function AdminSidebar({ dashboardPath = "/admin" }) {
  const destinations = [
    { label: "Dashboard", icon: "grid", to: dashboardPath, end: true },
    ...adminModules,
  ];

  return (
    <nav className={styles.sidebar} aria-label="Admin navigation">
      <div className={styles.brand}>
        <img src="/brand/ha-logo.png" alt="" width="40" height="40" />
        <span>H&A Clothing</span>
      </div>
      <ul className={styles.menu}>
        {destinations.map(({ label, icon, path, to, end }) => (
          <li key={label}>
            <NavLink className={styles.item} to={to ?? `${dashboardPath}/${path}`} end={end}>
              <Icon name={icon} size={17} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
