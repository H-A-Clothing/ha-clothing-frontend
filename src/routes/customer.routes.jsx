import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import LoginPage from '../features/account/pages/LoginPage.jsx';
import RegisterPage from '../features/account/pages/RegisterPage.jsx';
import AccountPage from '../features/account/pages/AccountPage.jsx';

// Member 3 routes. Mounted inside <Routes> in App.jsx.
export const customerRoutes = (
  <>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route
      path="/account"
      element={
        <ProtectedRoute>
          <AccountPage />
        </ProtectedRoute>
      }
    />
  </>
);
