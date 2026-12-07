import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Icon from "../../../components/Icon";
import { adminModules } from "../adminModules";
import styles from "./AdminSidebar.module.css";

export default function AdminSidebar({ dashboardPath = "/admin" }) {
  const { pathname } = useLocation();
  const productsPath = `${dashboardPath}/products-promotions`;
  const [productsOpen, setProductsOpen] = useState(() => pathname.startsWith(`${productsPath}/`));

  useEffect(() => {
    if (pathname.startsWith(`${productsPath}/`)) setProductsOpen(true);
  }, [pathname, productsPath]);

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
        {destinations.map(({ label, icon, path, to, end, children }) => (
          <li key={label}>
            <div className={styles.itemRow}>
              <NavLink className={styles.item} to={to ?? `${dashboardPath}/${path}`} end={end ?? !children}>
                <Icon name={icon} size={17} />
                {label}
              </NavLink>
              {children && (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-label={`${productsOpen ? "Collapse" : "Expand"} ${label}`}
                  aria-expanded={productsOpen}
                  aria-controls={`${path}-submenu`}
                  onClick={() => setProductsOpen((open) => !open)}
                >
                  <Icon name="chevronDown" size={16} className={productsOpen ? styles.chevronOpen : ""} />
                </button>
              )}
            </div>
            {children && (
              <ul id={`${path}-submenu`} className={styles.submenu} hidden={!productsOpen}>
                {children.map((child) => (
                  <li key={child.path}>
                    <NavLink className={styles.subitem} to={`${dashboardPath}/${path}/${child.path}`}>
                      <Icon name={child.icon} size={15} />
                      {child.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
