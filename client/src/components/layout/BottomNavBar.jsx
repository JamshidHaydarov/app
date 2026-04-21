import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore.js';
import { useTranslation } from '../../i18n/useTranslation.js';

const tabs = [
  { path: '/', icon: '🏠', labelKey: 'nav_home' },
  { path: '/catalog', icon: '🍽️', labelKey: 'nav_menu' },
  { path: '/cart', icon: '🛒', labelKey: 'nav_cart' },
  { path: '/orders', icon: '📦', labelKey: 'nav_orders' },
  { path: '/profile', icon: '👤', labelKey: 'nav_profile' },
];

export default function BottomNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const itemCount = useCartStore(s => s.getItemCount());
  const { t } = useTranslation();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 'var(--nav-bottom-offset)',
      left: '12px',
      right: '12px',
      zIndex: 100,
      height: 'var(--nav-height)',
      background: 'rgba(15,15,24,0.62)',
      backdropFilter: 'blur(50px) saturate(180%)',
      WebkitBackdropFilter: 'blur(50px) saturate(180%)',
      border: '0.5px solid rgba(255,255,255,0.09)',
      borderRadius: '22px',
      boxShadow: '0 8px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.06)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '0 4px',
    }}>
      {tabs.map(tab => {
        const active = tab.path === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.path);
        return (
          <button key={tab.path} onClick={() => navigate(tab.path)} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
            padding: '6px 14px', border: 'none', position: 'relative',
            borderRadius: '14px',
            background: active ? 'rgba(167,139,250,0.12)' : 'transparent',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            <span style={{
              fontSize: '20px', lineHeight: 1,
              filter: active ? 'drop-shadow(0 0 6px rgba(167,139,250,0.35))' : 'none',
              transition: 'filter 0.3s',
            }}>{tab.icon}</span>
            {tab.path === '/cart' && itemCount > 0 && (
              <span style={{
                position: 'absolute', top: '1px', right: '6px',
                background: 'var(--gradient-warm)', color: '#fff',
                fontSize: '9px', fontWeight: '700', width: '16px', height: '16px',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'bounceIn 0.3s ease',
                boxShadow: '0 2px 8px rgba(255,107,107,0.35)',
              }}>{itemCount > 9 ? '9+' : itemCount}</span>
            )}
            <span style={{
              fontSize: '10px', fontWeight: active ? '600' : '400',
              color: active ? '#c4b5fd' : 'var(--color-hint)',
              transition: 'color 0.3s',
              letterSpacing: '0.01em',
            }}>{t(tab.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
