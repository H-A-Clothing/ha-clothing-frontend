import { Link, Outlet } from "react-router-dom";
import ProductAdminNavigation from "../../features/product-admin/components/ProductAdminNavigation";
import "../../features/product-admin/product-admin.css";

export default function ProductAdminLayout() {
  return (
    <main className="pa-app">
      <aside className="pa-sidebar">
        <Link to="/admin/products" className="pa-brand">
          <span className="pa-logo">H&amp;A</span>
          <span>
            <strong>H&amp;A</strong>
            <small>Haute Lilac Atelier</small>
          </span>
        </Link>
        <div className="pa-nav-label">Products &amp; Promotions</div>
        <ProductAdminNavigation />
      </aside>
      <div className="pa-workspace">
        <header className="pa-topbar">
          <div className="pa-crumb">
            <span>H&amp;A BACK-OFFICE</span>
            <b>/</b>
            <strong>PRODUCT ADMIN</strong>
          </div>
          <div className="pa-topbar-user">
            <span>
              <strong>Product Admin</strong>
              <small>Member 4</small>
            </span>
            <span className="pa-avatar">HA</span>
          </div>
        </header>
        <Outlet />
      </div>
    </main>
  );
}