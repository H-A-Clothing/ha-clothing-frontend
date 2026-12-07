import ProtectedRoute from "../../routes/ProtectedRoute.jsx";
import AuthScope from "./components/AuthScope.jsx";
import AccountLayout from "./components/AccountLayout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AddressesPage from "./pages/AddressesPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import OrderDetailPage from "./pages/OrderDetailPage.jsx";
import ReturnsPage from "./pages/ReturnsPage.jsx";
import ReviewsPage from "./pages/ReviewsPage.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";

// M3 routes. Spread into the SiteLayout children in routes/customer.routes.jsx.
export const accountRoutes = [
  {
    element: <AuthScope />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      {
        path: "/account",
        element: (
          <ProtectedRoute>
            <AccountLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <ProfilePage /> },
          { path: "addresses", element: <AddressesPage /> },
          { path: "orders", element: <OrdersPage /> },
          { path: "orders/:id", element: <OrderDetailPage /> },
          { path: "returns", element: <ReturnsPage /> },
          { path: "reviews", element: <ReviewsPage /> },
        ],
      },
    ],
  },
];
