import React, { lazy, Suspense } from 'react';
import { Routes, Route } from "react-router-dom";
import { ErrorBoundary } from 'react-error-boundary';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import { StoresProvider } from './contexts/StoresContext';
import ProtectedRoute from './components/ProtectedRoute';
import { SnackbarProvider } from './components/Snackbar/SnakbarProvider';
import {LoadingComponent} from './components/Loading/LoadingComponent';
import {CategoryProvider} from "./contexts/CategoryContext";


function ErrorFallback({ error, resetErrorBoundary }) {
  return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#fff5f5',
        color: '#cc0000',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <h2>Something went wrong</h2>
        <pre style={{
          backgroundColor: '#ffebee',
          padding: '1rem',
          borderRadius: '4px',
          maxWidth: '800px',
          overflowX: 'auto'
        }}>
        {error.message}
      </pre>
        <button
            onClick={resetErrorBoundary}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
        >
          إعادة المحاولة
        </button>
      </div>
  );
}

const Login = lazy(() => import('./pages/Login'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AdminsPage = lazy(() => import('./pages/AdminsPage'));
const AdminDetailPage = lazy(() => import('./pages/AdminDetailPage'));
const StoresPage = lazy(() => import('./pages/StoresPage'));
const StoreDetailsPage = lazy(() => import('./pages/StoreDetailsPage'));
const TruckPage = lazy(() => import('./pages/TruckPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const OfferDetailsPage = lazy(() => import('./pages/OfferDetailsPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const OrderManagement = lazy(() => import('./pages/OrderManagement'));
const RewardsAndPointsPage = lazy(() => import('./pages/RewardsAndPointsPage'));
const PointsPage = lazy(() => import('./pages/PointsPage'));
const PrizesPage = lazy(() => import('./pages/PrizesPage'));
const ClusterPage = lazy(() => import('./pages/ClusterPage'));
const RegionPage = lazy(() => import('./pages/RegionPage'));
const SlidersPage = lazy(() => import('./pages/SlidersPage'));
const VisitsPage = lazy(() => import('./pages/VisitsPage'));
const DriverReportsPage = lazy(() => import('./pages/DriverReportsPage'));
// const DriverReportDetailsPage = lazy(() => import('./pages/DriverReportDetailsPage'));

function App() {
  return (
      <ErrorBoundary
          FallbackComponent={ErrorFallback}
          onReset={() => window.location.reload()}
      >
        <AuthProvider>
          <SnackbarProvider>
            <StoresProvider>
              <div>
                <Suspense fallback={<LoadingComponent />}>
                  <Routes>
                    <Route path='/' element={<Login />} />
                    <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute>
                            <Layout />
                          </ProtectedRoute>
                        }>
                      <Route index element={<DashboardPage />} />
                      <Route path="users/stores" element={<StoresPage />} />
                      <Route path="users/stores/:storeId" element={<StoreDetailsPage />} />
                      <Route path="users/admins" element={<AdminsPage />} />
                      <Route path="users/admins/:userId" element={<AdminDetailPage />} />
                      <Route path="trucks" element={<TruckPage />} />
                      <Route path="offers" element={<OffersPage />} />
                      <Route path="offers/:id" element={<OfferDetailsPage />} />
                      <Route path="offers/:id/products/:productId" element={<ProductDetailsPage />} />
                      <Route path="categories" element={<CategoryPage />} />
                      <Route path="categories/:categoryId/products" element={
                        <CategoryProvider>
                          <ProductsPage />
                        </CategoryProvider>
                      } />
                      <Route path="products" element={
                        <CategoryProvider>
                          <ProductsPage />
                        </CategoryProvider>
                      } />
                      <Route path="categories/:categoryId/products/:productId" element={<ProductDetailsPage />} />
                      <Route path="products/:productId" element={<ProductDetailsPage />} />
                      <Route path="orders/:orderId/products/:productId" element={<ProductDetailsPage />} />
                      <Route path="orders/:orderId/offers/:id" element={<OfferDetailsPage />} />
                      <Route path="orders" element={<OrdersPage />} />
                      <Route path="orders/:orderId" element={<OrderManagement />} />
                      <Route path="rewards&points" element={<RewardsAndPointsPage />}>
                        <Route index element={<PointsPage />} />
                        <Route path="points" element={<PointsPage />} />
                        <Route path="prizes" element={<PrizesPage />} />
                      </Route>
                      <Route path="clusters" element={<ClusterPage />} />
                      <Route path="regions" element={<RegionPage />} />
                      <Route path="sliders" element={<SlidersPage />} />
                        <Route path="visits" element={<VisitsPage />} />
                        <Route path="driver-reports" element={<DriverReportsPage />} />
                        <Route path="driver-reports/:orderId" element={<OrderManagement />} />
                        <Route path="driver-reports/store/:storeId" element={<StoreDetailsPage/>} />
                    </Route>
                  </Routes>
                </Suspense>
              </div>
            </StoresProvider>
          </SnackbarProvider>
        </AuthProvider>
      </ErrorBoundary>
  );
}

export default App;