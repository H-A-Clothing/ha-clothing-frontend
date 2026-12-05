import { NavLink } from "react-router-dom";
import Icon from "../../../components/Icon";

// [icon, label, path]. Add an entry here when a new product admin screen is added.
const items = [
  ["grid", "Categories", "/admin/products/categories"],
  ["leaf", "Colours", "/admin/products/colors"],
];

export default function ProductAdminNavigation() {
  return (
    <nav className="pa-nav" aria-label="Product admin">
      {items.map(([icon, label, to]) => (
        <NavLink to={to} key={to} className={({ isActive }) => `pa-nav-item${isActive ? " is-active" : ""}`}>
          <Icon name={icon} size={16} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}