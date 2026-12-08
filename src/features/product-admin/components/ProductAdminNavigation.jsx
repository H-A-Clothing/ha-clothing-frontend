import { Link, useLocation } from "react-router-dom";
import Icon from "../../../components/Icon";

// [icon, label, path, which current paths highlight it]. Add an entry here for each new screen.
const items = [
  ["bag", "Products", "/admin/products", (path) => path === "/admin/products" || path === "/admin/products/new" || /^\/admin\/products\/\d+\/edit$/.test(path)],
  ["grid", "Categories", "/admin/products/categories", (path) => path.startsWith("/admin/products/categories")],
  ["leaf", "Colours", "/admin/products/colors", (path) => path.startsWith("/admin/products/colors")],
  ["gift", "Promotions", "/admin/products-promotions/promotions", (path) => path.startsWith("/admin/products-promotions/promotions")],
];

export default function ProductAdminNavigation() {
  const path = useLocation().pathname.replace(/\/+$/, "") || "/";
  return (
    <nav className="pa-nav" aria-label="Product admin">
      {items.map(([icon, label, to, isActive]) => (
        <Link to={to} key={to} className={`pa-nav-item${isActive(path) ? " is-active" : ""}`}>
          <Icon name={icon} size={16} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}