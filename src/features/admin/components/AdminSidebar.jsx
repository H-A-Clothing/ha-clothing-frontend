import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Icon from "../../../components/Icon";
import { adminModules } from "../adminModules";
import styles from "./AdminSidebar.module.css";

export default function AdminSidebar({ dashboardPath = "/admin" }) {
  const { pathname } = useLocation();
  const [openModules, setOpenModules] = useState(() => Object.fromEntries(
    adminModules
      .filter(({ path, children }) => children?.length && pathname.startsWith(`${dashboardPath}/${path}/`))
      .map(({ path }) => [path, true]),
  ));

  useEffect(() => {
    const activeModule = adminModules.find(({ path, children }) => children?.length && pathname.startsWith(`${dashboardPath}/${path}/`));
    if (activeModule) setOpenModules((open) => ({ ...open, [activeModule.path]: true }));
  }, [pathname, dashboardPath]);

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
                  aria-label={`${openModules[path] ? "Collapse" : "Expand"} ${label}`}
                  aria-expanded={Boolean(openModules[path])}
                  aria-controls={`${path}-submenu`}
                  onClick={() => setOpenModules((open) => ({ ...open, [path]: !open[path] }))}
                >
                  <Icon name="chevronDown" size={16} className={openModules[path] ? styles.chevronOpen : ""} />
                </button>
              )}
            </div>
            {children && (
              <ul id={`${path}-submenu`} className={styles.submenu} hidden={!openModules[path]}>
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
