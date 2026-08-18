import { useEffect, useState, lazy, Suspense } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";

import AppLayout from "../layout/AppLayout";
import { BACKEND_URL } from "../helper/BaseUrl";
import { APP_ROUTES, STORAGE_KEYS, API_ENDPOINTS } from "@/constants";

// Lazy-loaded route components for code splitting & initial bundle optimization
const SignIn = lazy(() => import("../pages/AuthPages/SignIn"));
const Home = lazy(() => import("../pages/Dashboard/Home"));
const PurchaseInvoice = lazy(() => import("../pages/Purchase/PurchaseInvoice/PurchaseInvoice"));
const PurchaseHistory = lazy(() => import("../pages/Purchase/PurchaseHistory/PurchaseHistory"));
const PurchaseEntryList = lazy(() => import("../pages/Purchase/PurchaseEntry/PurchaseEntryList"));
const SellInvoice = lazy(() => import("../pages/Sell/SellInvoice/SellInvoice"));
const SellHistory = lazy(() => import("../pages/Sell/SellHistory/SellHistory"));
const SellInvoicePDFPreview = lazy(() => import("../pages/Sell/SellInvoice/SellInvoicePDFPreview"));
const Reports = lazy(() => import("../pages/Reports/Reports"));
const WarehouseList = lazy(() => import("../pages/Warehouse/WarehouseList"));
const SupplierList = lazy(() => import("../pages/Supplier/SupplierList"));
const CustomerList = lazy(() => import("../pages/Customer/CustomerList"));
const ProductList = lazy(() => import("../pages/Product/ProductList"));
const UserList = lazy(() => import("../pages/User/UserList"));
const Profile = lazy(() => import("../pages/Profile/Profile"));
const RoleList = lazy(() => import("../pages/Settings/RoleList"));
const BatchList = lazy(() => import("../pages/Batch/BatchList"));
const LedgerList = lazy(() => import("../pages/Ledger/LedgerList"));
const LedgerDetail = lazy(() => import("../pages/Ledger/LedgerDetail"));
const AuditLogList = lazy(() => import("../pages/AuditLogs/AuditLogList"));
const MRTracking = lazy(() => import("../pages/MR/MRTracking"));
const RepresentativeList = lazy(() => import("../pages/MR/RepresentativeList"));
const NotFound = lazy(() => import("../pages/OtherPage/NotFound"));

// Smooth Suspense Fallback Spinner Component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
  </div>
);

const AppRouter = () => {
  const getToken = () => Cookies.get(STORAGE_KEYS.TOKEN) || Cookies.get("CBO-Token") || Cookies.get("token");

  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    return getToken() ? (
      <Navigate to={APP_ROUTES.DASHBOARD} replace />
    ) : (
      <>{children}</>
    );
  };

  // Protected Route with Silent Token Refresh
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
      !!getToken()
    );

    useEffect(() => {
      const token = getToken();
      if (token) {
        setIsAuthenticated(true);
        setCheckingAuth(false);
        return;
      }

      // Silent refresh via HttpOnly refresh cookie or fallback storage on browser restart / session restore
      const storedRefreshToken =
        Cookies.get(STORAGE_KEYS.REFRESH_TOKEN) ||
        (typeof localStorage !== "undefined" ? localStorage.getItem("cbo_refreshToken") : "");

      axios
        .post(
          `${BACKEND_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
          { refreshToken: storedRefreshToken || undefined },
          { withCredentials: true }
        )
        .then((res) => {
          if (res.data && res.data.token) {
            Cookies.set(STORAGE_KEYS.TOKEN, res.data.token, { expires: 30 });
            if (res.data.refreshToken) {
              Cookies.set(STORAGE_KEYS.REFRESH_TOKEN, res.data.refreshToken, { expires: 30 });
              try {
                localStorage.setItem("cbo_refreshToken", res.data.refreshToken);
              } catch {}
            }
            if (res.data.userId)
              Cookies.set(STORAGE_KEYS.USER_ID, res.data.userId, { expires: 30 });
            if (res.data.role)
              Cookies.set(STORAGE_KEYS.ROLE, res.data.role, { expires: 30 });
            if (res.data.permissions)
              Cookies.set(
                STORAGE_KEYS.PERMISSIONS,
                JSON.stringify(res.data.permissions),
                { expires: 30 }
              );
            if (res.data.assignedWarehouse)
              Cookies.set(
                STORAGE_KEYS.ASSIGNED_WAREHOUSE,
                JSON.stringify(res.data.assignedWarehouse),
                { expires: 30 }
              );
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
          }
        })
        .catch(() => {
          setIsAuthenticated(false);
        })
        .finally(() => {
          setCheckingAuth(false);
        });
    }, []);

    if (checkingAuth) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
        </div>
      );
    }

    return isAuthenticated ? <>{children}</> : <Navigate to={APP_ROUTES.SIGNIN} replace />;
  };

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Default Route - Redirect to Sign In */}
        <Route path="/" element={<Navigate to="/signin" replace />} />

        {/* Public Route */}
        <Route path="/signin" element={<PublicRoute><SignIn /></PublicRoute>} />

        {/* Protected + Layout Routes */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/dashboard" index element={<Home />} />
          <Route path="/purchase-invoice" index element={<PurchaseInvoice />} />
          <Route path="/purchase-history" index element={<PurchaseHistory />} />
          <Route path="/purchase-entry" index element={<PurchaseEntryList />} />
          <Route path="/sales-invoice" index element={<SellInvoice />} />
          <Route path="/sales-history" index element={<SellHistory />} />
          <Route path="/products" index element={<ProductList />} />
          <Route path="/batches" index element={<BatchList />} />
          <Route path="/reports" index element={<Reports />} />
          <Route path="/warehouses" index element={<WarehouseList />} />
          <Route path="/suppliers" index element={<SupplierList />} />
          <Route path="/customers" index element={<CustomerList />} />
          <Route path="/users" index element={<UserList />} />
          <Route path="/profile" index element={<Profile />} />
          <Route path="/roles" index element={<RoleList />} />
          <Route path="/audit-logs" index element={<AuditLogList />} />
          <Route path="/ledger" index element={<LedgerList />} />
          <Route path="/ledger/:id" index element={<LedgerDetail />} />
          <Route path="/mr-tracking" index element={<MRTracking />} />
          <Route path="/representatives" index element={<RepresentativeList />} />
          {/* PDF Preview Route */}
          <Route path="/pdf-test" element={<SellInvoicePDFPreview />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;