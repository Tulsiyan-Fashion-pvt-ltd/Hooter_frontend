import { lazy, Suspense, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { SpinnerContext, toastContext as ToastContext } from "./appContext";
import { Spinner } from "./components/spinner";
import useToast from "./hooks/useToast";
import Toast from "./components/Toast";
import "./App.css";
import { Protect, PreventAuth } from "./modules/auth";
import Layout from "./layout";
import "./css/layout/animations.css";

const Login = lazy(() => import("./pages/login"));
const Homepage = lazy(() => import("./pages/homepage"));
const Register = lazy(() => import("./pages/register"));
const Signup = lazy(() => import("./pages/signup"));
const SelectBrand = lazy(() => import("./pages/select-brand"));
const Catalog = lazy(() => import("./pages/catalog"));
const Orders = lazy(() => import("./pages/orders"));
const Returns = lazy(() => import("./pages/returns"));
const AddCatalog = lazy(() => import("./pages/add-catalog"));
const AddBulkCatalog = lazy(() => import("./pages/add-bulk-catalog"));
const Inventory = lazy(() => import("./components/inventoryTab"));
const InwardEntry = lazy(() => import("./pages/inward-entry"));
const EditInventory = lazy(() => import("./pages/edit-catalog"));
const ProductDetails = lazy(() => import("./pages/product-details"));
const Integrations = lazy(() => import("./pages/integrations"));
const StockInventory = lazy(() => import("./pages/stockInventory"));
const ConsignmentsInventory = lazy(() => import("./pages/consignmentsInventory"));
const Shipping = lazy(() => import("./pages/shipping"));
const Payments = lazy(() => import("./pages/payments"));

function App() {
  const location = useLocation();
  const [showSpinner, setShowSpinner] = useState(false);
  const [toast, showToast, hideToast] = useToast();

  // Removing the leading / prefix from the path
  const pathArray = location.pathname.split("/");
  const suffix = pathArray[pathArray.length - 1];

  if (suffix.trim() === "" && suffix.length > 1) {
    return <Navigate to={location.pathname.replace(/\/$/, "")} />;
  }

  return (
    <SpinnerContext.Provider value={setShowSpinner}>
      <ToastContext.Provider value={showToast}>
        {showSpinner && <Spinner />}

        {/* -- TOAST ---------------------------------------------------------- */}
        <Toast toast={toast} onClose={hideToast} position="bottom-right" />

        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route
              element={
                <Protect>
                  <Layout />
                </Protect>
              }
            >
              <Route path="/" element={<Homepage />} />

              <Route path="/catalog" element={<Catalog />} />
              <Route path="/catalog/product" element={<ProductDetails />} />
              <Route path="/catalog/add-catalog" element={<AddCatalog />} />
              <Route path="/catalog/add-bulk-catalog" element={<AddBulkCatalog />} />
              <Route path="/catalog/edit" element={<EditInventory />} />

              {/* Redirect /inventory to default tab /inventory/stocks */}
              <Route path="/inventory" element={<Navigate to="/inventory/stocks" replace />} />
              <Route path="/inventory/stock" element={<Navigate to="/inventory/stocks" replace />} />
              <Route path="/inventory/stocks" element={<StockInventory />} />
              <Route path="/inventory/inward" element={<Navigate to="/inventory/consignments" replace />} />
              <Route path="/inventory/consignments" element={<ConsignmentsInventory />} />
              <Route path="/inventory/grn" element={<Inventory tab={"grn"} />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/active-orders" element={<Orders />} />
              <Route path="/orders/all-orders" element={<Orders />} />
              <Route path="/all-orders" element={<Orders />} />
              <Route path="/orders/processing" element={<Orders />} />
              <Route path="/orders/returns" element={<Returns />} />
              <Route path="/returns" element={<Returns />} />
              <Route path="/shipping" element={<Shipping />} />
              <Route path="/shipping/all-shipments" element={<Shipping />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/payments/transactions" element={<Payments />} />
              <Route path="/integrations" element={<Integrations />} />
              <Route path="/settings/integrations" element={<Integrations />} />
              <Route path="/platforms/flipkart/auth/callback" element={<Integrations />} />
            </Route>

            {/* To enter the inwards this is why it is seperate from the layout */}
            <Route
              path="/inventory/inward/entry"
              element={
                <Protect>
                  <InwardEntry />
                </Protect>
              }
            />
            <Route
              path="/brand/register"
              element={
                <Protect>
                  <Register />
                </Protect>
              }
            />
            <Route
              path="/select-brand"
              element={
                <Protect>
                  <SelectBrand />
                </Protect>
              }
            />
            <Route
              path="/login"
              element={
                <PreventAuth>
                  <Login />
                </PreventAuth>
              }
            />
            <Route
              path="/signup"
              element={
                <PreventAuth>
                  <Signup />
                </PreventAuth>
              }
            />
            <Route path="/*" element={<>404</>} />
          </Routes>
        </Suspense>
      </ToastContext.Provider>
    </SpinnerContext.Provider>
  );
}

export default App;
