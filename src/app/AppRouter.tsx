import { Route, Routes, Navigate } from "react-router-dom";
import Cookies from "js-cookie";

import NotFound from "../pages/OtherPage/NotFound";
import AppLayout from "../layout/AppLayout";

import SignIn from "../pages/AuthPages/SignIn";
import Home from "../pages/Dashboard/Home";
import PurchaseInvoice from "../pages/Purchase/PurchaseInvoice/PurchaseInvoice";
import PurchaseHistory from "../pages/Purchase/PurchaseHistory/PurchaseHistory";
import PurchaseEntryList from "../pages/Purchase/PurchaseEntry/PurchaseEntryList";
import SellInvoice from "../pages/Sell/SellInvoice/SellInvoice";
import SellHistory from "../pages/Sell/SellHistory/SellHistory";
import SellInvoicePDFPreview from "../pages/Sell/SellInvoice/SellInvoicePDFPreview";
import Reports from "../pages/Reports/Reports";
import WarehouseList from "../pages/Warehouse/WarehouseList";
import SupplierList from "../pages/Supplier/SupplierList";
import CustomerList from "../pages/Customer/CustomerList";
import ProductList from "../pages/Product/ProductList";
import UserList from "../pages/User/UserList";
import Profile from "../pages/Profile/Profile";
import RoleList from "../pages/Settings/RoleList";
import BatchList from "../pages/Batch/BatchList";
import LedgerList from "../pages/Ledger/LedgerList";
import LedgerDetail from "../pages/Ledger/LedgerDetail";

import { APP_ROUTES, STORAGE_KEYS } from "@/constants";

const AppRouter = () => {
  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    return Cookies.get(STORAGE_KEYS.TOKEN) ? (
      <Navigate to={APP_ROUTES.DASHBOARD} replace />
    ) : (
      <>{children}</>
    );
  };

  // Protected Route
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const authed = Cookies.get(STORAGE_KEYS.TOKEN);
    return authed ? <>{children}</> : <Navigate to={APP_ROUTES.SIGNIN} replace />;
  };

  return (
    <Routes>
      {/* Default Route - Redirect to Sign In */}
      <Route path="/" element={<Navigate to="/signin" replace />} />
      
      {/* Public Route - Accessible on all devices */}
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
        <Route path="/ledger" index element={<LedgerList />} />
        <Route path="/ledger/:id" index element={<LedgerDetail />} />
        {/* Development PDF Preview Route */}
        <Route path="/pdf-test" element={<SellInvoicePDFPreview />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;