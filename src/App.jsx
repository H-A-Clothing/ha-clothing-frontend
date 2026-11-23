import { Link, Route, Routes } from 'react-router-dom';
import { customerRoutes } from './routes/customer.routes.jsx';
import { useAuth } from './hooks/useAuth.js';

function Home() {
  return <p style={{ padding: 24 }}>Home (Member 1 builds the storefront here).</p>;
}

function NotFound() {
  return <p style={{ padding: 24 }}>Page not found.</p>;
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      <nav style={{ display: 'flex', gap: 16, padding: '12px 24px', borderBottom: '1px solid #eee' }}>
        <Link to="/">Home</Link>
        {user ? (
          <Link to="/account">Account</Link>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        {customerRoutes}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
