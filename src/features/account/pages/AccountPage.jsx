import { useAuth } from '../../../hooks/useAuth.js';
import '../account.css';

export default function AccountPage() {
  const { user, logout } = useAuth();
  return (
    <div className="acc-page">
      <div className="acc-card">
        <h1 className="acc-title">My account</h1>
        <p>{user.first_name} {user.last_name}</p>
        <p>{user.email}</p>
        <button className="acc-btn" onClick={logout}>Log out</button>
      </div>
    </div>
  );
}
