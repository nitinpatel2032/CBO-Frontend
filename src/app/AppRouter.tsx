import { useEffect, useState } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Cookies from "js-cookie";

import NotFound from "../pages/OtherPage/NotFound";
import Mobile from "../components/Mobile/Mobile";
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

const AppRouter = () => {
  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const token = Cookies.get("CBO-Token");
    return token ? <Navigate to="/dashboard" replace /> : <>{children}</>;
  };

  // Protected Route
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const authed = Cookies.get("CBO-Token");
    return authed ? <>{children}</> : <Navigate to="/signin" replace />;
  };

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const isMobileView = windowWidth < 846; // Example threshold for mobile view

  return (
    <>
      {isMobileView ? (<Mobile />) : (
        <Routes>
          {/* Default Route - Redirect to Sign In */}
          <Route path="/" element={<Navigate to="/signin" replace />} />
          {/* Public Route */}
          <Route path="/signin" element={<PublicRoute><SignIn /></PublicRoute>}></Route>
          {/* Protected + Layout Routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" index element={<Home />} />
            <Route path="/purchase-invoice" index element={<PurchaseInvoice />} />
            <Route path="/purchase-history" index element={<PurchaseHistory />} />
            <Route path="/purchase-entry" index element={<PurchaseEntryList />} />
            <Route path="/sell-invoice" index element={<SellInvoice />} />
            <Route path="/sell-history" index element={<SellHistory />} />
            <Route path="/products" index element={<ProductList />} />
            <Route path="/batches" index element={<BatchList />} />
            <Route path="/reports" index element={<Reports />} />
            <Route path="/warehouses" index element={<WarehouseList />} />
            <Route path="/suppliers" index element={<SupplierList />} />
            <Route path="/customers" index element={<CustomerList />} />
            <Route path="/users" index element={<UserList />} />
            <Route path="/profile" index element={<Profile />} />
            <Route path="/roles" index element={<RoleList />} />
            {/* Development PDF Preview Route */}
            <Route path="/pdf-test" element={<SellInvoicePDFPreview />} />
          </Route>
          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
    </>
  );
};

export default AppRouter;