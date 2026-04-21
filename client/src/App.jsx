import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import FavoritesPage from './pages/FavoritesPage';
import ReviewPage from './pages/ReviewPage';
import ProfilePage from './pages/ProfilePage';
import RestaurantPage from './pages/RestaurantPage';
import AdminGuard from './components/AdminGuard';
import Spinner from './components/ui/Spinner';
import { useCartStore } from './store/useCartStore.js';
import { useFavoritesStore } from './store/useFavoritesStore.js';
import { useUserStore } from './store/useUserStore.js';
import { useLanguageStore } from './store/useLanguageStore.js';

const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminRestaurantsPage = lazy(() => import('./pages/admin/AdminRestaurantsPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminRestaurantAdminsPage = lazy(() => import('./pages/admin/AdminRestaurantAdminsPage'));

function AdminRoute({ children }) {
  return (
    <Suspense fallback={<Spinner />}>
      <AdminGuard>
        <AdminLayout>{children}</AdminLayout>
      </AdminGuard>
    </Suspense>
  );
}

export default function App() {
  const fetchCart = useCartStore(s => s.fetchCart);
  const fetchFavorites = useFavoritesStore(s => s.fetchFavorites);
  const fetchProfile = useUserStore(s => s.fetchProfile);
  const fetchAddresses = useUserStore(s => s.fetchAddresses);
  const setLanguage = useLanguageStore(s => s.setLanguage);

  useEffect(() => {
    // Force Telegram WebApp into dark theme layout/header
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.expand();
      try {
        tg.setHeaderColor('#07070d');
        tg.setBackgroundColor('#07070d');
      } catch (e) {}
    }

    // Set language from URL param if present (passed by bot via ?lang=xx)
    const params = new URLSearchParams(window.location.search);
    const lang = params.get('lang');
    if (lang && ['ru', 'uz', 'en'].includes(lang)) {
      setLanguage(lang);
    }
    Promise.all([fetchCart(), fetchFavorites(), fetchProfile(), fetchAddresses()]);
  }, []);

  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:categoryId" element={<CatalogPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/orders/:id" element={<OrderTrackingPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/review/:productId" element={<ReviewPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/restaurant/:id" element={<RestaurantPage />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          <Route path="/admin/products" element={<AdminRoute><AdminProductsPage /></AdminRoute>} />
          <Route path="/admin/products/new" element={<AdminRoute><AdminProductFormPage /></AdminRoute>} />
          <Route path="/admin/products/:id/edit" element={<AdminRoute><AdminProductFormPage /></AdminRoute>} />
          <Route path="/admin/categories" element={<AdminRoute><AdminCategoriesPage /></AdminRoute>} />
          <Route path="/admin/restaurants" element={<AdminRoute><AdminRestaurantsPage /></AdminRoute>} />
          <Route path="/admin/orders" element={<AdminRoute><AdminOrdersPage /></AdminRoute>} />
          <Route path="/admin/admins" element={<AdminRoute><AdminRestaurantAdminsPage /></AdminRoute>} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
