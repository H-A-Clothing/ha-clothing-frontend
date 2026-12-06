import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth.js';
import '../account.css';

const links = [
  { to: '/account', label: 'Profile', end: true },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/orders', label: 'My orders' },
  { to: '/account/returns', label: 'Returns & refunds' },
  { to: '/account/reviews', label: 'My reviews' },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="acc-area">
      <div className="acc-shell">
        <aside className="acc-sidebar">
          <div className="acc-user">
            <div className="acc-user-name">{user.first_name} {user.last_name}</div>
            <div className="acc-user-email">{user.email}</div>
          </div>
          <nav className="acc-menu">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
            ))}
          </nav>
          <button className="acc-logout" onClick={logout}>Log out</button>
        </aside>
        <main className="acc-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
