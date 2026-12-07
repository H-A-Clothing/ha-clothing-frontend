import { Outlet } from "react-router-dom";
import { AuthProvider } from "../../../context/AuthContext.jsx";

// Gives the account pages (login, register, /account/...) access to useAuth()
// without touching the shared App.jsx provider list.
export default function AuthScope() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
