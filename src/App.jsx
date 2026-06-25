import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "./components/auth/RegisterPage";
import EmailVerificationPage from "./components/auth/EmailVerificationPage";
import LoginPage from "./components/auth/LoginPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import OwnerRoute from "./components/auth/OwnerRoute";
import OwnerDashboard from "./components/owner/OwnerDashboard";
import CustomerPage from "./components/customer/CustomerPage";
import AdminRoute from "./components/auth/AdminRoute";
import AdminDashboard from "./components/admin/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public routes ── */}
        <Route path="/register"     element={<RegisterPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/login"        element={<LoginPage />} />
        <Route path="/"             element={<CustomerPage />} />

        {/* ── Protected routes ── */}
        <Route element={<ProtectedRoute />}>
          {/* ── Owner routes ── */}
          <Route element={<OwnerRoute />}>
            <Route path="/owner/dashboard" element={<OwnerDashboard />} />
          </Route>
          
          {/* ── Admin routes ── */}
          <Route element={<AdminRoute />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>
        </Route>

        {/* ── Fallback ── */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
