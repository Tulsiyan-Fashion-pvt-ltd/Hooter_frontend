import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import './App.css';

import { Protect, PreventAuth } from "./features/auth";
import AppShell from "./app/layout/AppShell";
import AppProviders from "./app/providers/AppProviders";
import { Spinner } from "./shared/design-system/components/Spinner";

const DashboardPage = lazy(() => import("./features/dashboard"));
const CatalogPage = lazy(() => import("./features/catalog/pages/CatalogPage"));
const ProductDetailsPage = lazy(() => import("./features/catalog/pages/ProductDetailsPage"));
const AddCatalogPage = lazy(() => import("./features/catalog/pages/AddCatalogPage"));
const AddBulkCatalogPage = lazy(() => import("./features/catalog/pages/AddBulkCatalogPage"));
const EditCatalogPage = lazy(() => import("./features/catalog/pages/EditCatalogPage"));
const InventoryPage = lazy(() => import("./features/inventory/InventoryPage"));
const InwardEntryPage = lazy(() => import("./features/inventory/InwardEntryPage"));
const IntegrationsPage = lazy(() => import("./features/integrations/IntegrationsPage"));
const Orders = lazy(() => import("./features/orders"));
const Shipping = lazy(() => import("./features/shipping"));
const Payments = lazy(() => import("./features/payments"));
const LoginPage = lazy(() => import("./features/auth/LoginPage"));
const SignupPage = lazy(() => import("./features/auth/SignupPage"));
const RegisterBrandPage = lazy(() => import("./features/brand/RegisterBrandPage"));
const SelectBrandPage = lazy(() => import("./features/brand/SelectBrandPage"));
const DesignSystemShowcase = import.meta.env.DEV
  ? lazy(() => import("./shared/design-system/showcase/DesignSystemShowcase"))
  : null;

function App() {
  const location = useLocation();

  const pathArray = location.pathname.split('/');
  const suffix = pathArray[pathArray.length - 1];

  if (suffix.trim() === "" && suffix.length > 1) {
    return <Navigate to={location.pathname.replace(/\/$/, "")} />;
  }

  return (
    <AppProviders>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route
            element={
              <Protect>
                <AppShell />
              </Protect>
            }
          >
            <Route path="/" element={<DashboardPage />} />

            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/catalog/product" element={<ProductDetailsPage />} />
            <Route path="/catalog/add-catalog" element={<AddCatalogPage />} />
            <Route path="/catalog/add-bulk-catalog" element={<AddBulkCatalogPage />} />
            <Route path="/catalog/edit" element={<EditCatalogPage />} />

            <Route path="/inventory" element={<Navigate to="/inventory/stock" replace />} />
            <Route path="/inventory/stock" element={<InventoryPage tab={"inventory"} />} />
            <Route path="/inventory/inward" element={<InventoryPage tab={"inward"} />} />
            <Route path="/inventory/grn" element={<InventoryPage tab={"grn"} />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/active-orders" element={<Orders />} />
            <Route path="/orders/all-orders" element={<Orders />} />
            <Route path="/shipping" element={<Shipping />} />
            <Route path="/shipping/all-shipments" element={<Shipping />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/payments/transactions" element={<Payments />} />
            <Route path="/integrations" element={<IntegrationsPage />} />
            <Route path="/settings/integrations" element={<IntegrationsPage />} />
            <Route path="/platforms/flipkart/auth/callback" element={<IntegrationsPage />} />
          </Route>
          
          <Route
            path="/inventory/inward/entry"
            element={
              <Protect>
                <InwardEntryPage />
              </Protect>
            }
          />
          <Route
            path="/brand/register"
            element={
              <Protect>
                <RegisterBrandPage />
              </Protect>
            }
          />
          <Route
            path="/select-brand"
            element={
              <Protect>
                <SelectBrandPage />
              </Protect>
            }
          />
          <Route
            path="/login"
            element={
              <PreventAuth>
                <LoginPage />
              </PreventAuth>
            }
          />
          <Route
            path="/signup"
            element={
              <PreventAuth>
                <SignupPage />
              </PreventAuth>
            }
          />
          {import.meta.env.DEV && DesignSystemShowcase && (
            <Route path="/dev/design-system" element={<DesignSystemShowcase />} />
          )}
          <Route path="/*" element={<>404</>} />
        </Routes>
      </Suspense>
    </AppProviders>
  );
}

export default App;
