import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCatalogStore } from '../../store/useCatalogStore';
import { useCartStore } from '../../store/useCartStore';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useAdminStore } from '../../store/useAdminStore';
import { useTranslation } from '../../i18n/useTranslation.js';

const allTabs = [
  { path: '/admin', icon: '\ud83d\udcca', labelKey: 'tab_dashboard', superOnly: false },
  { path: '/admin/orders', icon: '\ud83d\udce6', labelKey: 'tab_orders', superOnly: false },
  { path: '/admin/restaurants', icon: '\uD83C\uDFEA', labelKey: 'tab_restaurants', superOnly: true },
  { path: '/admin/products', icon: '\ud83c\udf7d\ufe0f', labelKey: 'tab_products', superOnly: false },
  { path: '/admin/categories', icon: '\ud83d\udcc2', labelKey: 'tab_categories', superOnly: true },
  { path: '/admin/admins', icon: '\uD83D\uDC65', labelKey: 'tab_admins', superOnly: true },
];

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isSuperAdmin = useAdminStore(s => s.isSuperAdmin);
  const adminRestaurantId = useAdminStore(s => s.adminRestaurantId);
  const restaurants = useAdminStore(s => s.restaurants);
  const { t } = useTranslation();

  const visibleTabs = allTabs.filter(tab => isSuperAdmin || !tab.superOnly);

  const headerTitle = isSuperAdmin
    ? 'Admin Panel'
    : restaurants.find(r => r.id === adminRestaurantId)?.name || 'Admin Panel';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px',
        background: 'rgba(10,10,15,0.95)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky', top: 0, zIndex: 50,
        backdropFilter: 'blur(20px)',
      }}>
        <span style={{ fontSize: '16px', fontWeight: '700', color: '#a78bfa' }}>
          {headerTitle}
        </span>
        <button
          onClick={() => {
            useCatalogStore.getState().fetchCategories();
            useCatalogStore.getState().fetchProducts();
            useCartStore.getState().fetchCart();
            useFavoritesStore.getState().fetchFavorites();
            navigate('/');
          }}
          style={{
            padding: '6px 14px', borderRadius: '10px', border: 'none',
            background: 'rgba(108,92,231,0.15)', color: '#a78bfa',
            fontSize: '12px', fontWeight: '600', cursor: 'pointer',
          }}
        >
          {t('back_to_shop')}
        </button>
      </div>

      <div style={{ paddingBottom: '70px' }}>
        {children}
      </div>

      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(10,10,15,0.95)',
        backdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', justifyContent: 'space-around',
        padding: '6px 0',
        paddingBottom: 'max(6px, env(safe-area-inset-bottom))',
      }}>
        {visibleTabs.map(tab => {
          const active = tab.path === '/admin'
            ? location.pathname === '/admin'
            : location.pathname.startsWith(tab.path);
          return (
            <button key={tab.path} onClick={() => navigate(tab.path)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
              padding: '6px 12px', border: 'none', background: 'transparent', cursor: 'pointer',
              transition: 'transform 0.2s', transform: active ? 'scale(1.08)' : 'scale(1)',
            }}>
              <span style={{
                fontSize: '22px', lineHeight: 1,
                filter: active ? 'drop-shadow(0 0 8px rgba(108,92,231,0.6))' : 'none',
              }}>{tab.icon}</span>
              <span style={{
                fontSize: '10px', fontWeight: active ? '600' : '400',
                color: active ? '#a78bfa' : 'var(--color-hint)', transition: 'color 0.2s',
              }}>{t(tab.labelKey)}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
