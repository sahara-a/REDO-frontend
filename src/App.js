import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import QuotationPage from "./pages/QuotationPage";
import ProjectManagementPage from "./pages/ProjectManagementPage";
import QuotationDetailPage from "./features/projects/components/QuotationDetailPage";
import LoginPage from "./pages/LoginPage";
import UsersPage from "./features/user_management/pages/UsersPage";
import Layout from "./components/layout/Layout";
import { getToken } from "./utils/storage";
import { AuthProvider, useAuth } from "./context/AuthContext"; 
import './App.css';

function AppRoutes() {
  const { user, loading } = useAuth();
  const isAuth = !!getToken();

  if (loading) return <div>Loading...</div>; // spinner later

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected */}
      {isAuth && (
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/quotations" element={<QuotationPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/projects" element={<ProjectManagementPage />} />
          <Route path="/projects/quotation/:id" element={<QuotationDetailPage />} />
        </Route>
      )}

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={isAuth ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
