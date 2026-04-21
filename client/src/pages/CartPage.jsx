import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useCartStore } from '../store/useCartStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useTranslation } from '../i18n/useTranslation.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { getLocalizedField, formatWeight } from '../utils/localize.js';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, getSubtotal, getDeliveryFee, getTotal, getDistinctRestaurantCount } = useCartStore();
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);

  if (items.length === 0) {
    return (
      <div style={{ background: '#07070d', minHeight: '100vh' }}>
        <Header title={t('cart')} showBack />
        <div style={{ textAlign: 'center', padding: '80px 16px' }} className="fade-in">
          <div style={{ fontSize: '72px', marginBottom: '16px' }}>🛒</div>
          <div style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: '#f2f2f7' }}>{t('cart_empty')}</div>
          <div style={{ fontSize: '14px', color: '#8e8e93', marginBottom: '28px' }}>
            {t('cart_empty_subtitle')}
          </div>
          <button onClick={() => navigate('/catalog')} style={{
            padding: '14px 32px', borderRadius: '16px', border: 'none',
            background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff',
            fontSize: '15px', fontWeight: '600',
            boxShadow: '0 4px 20px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
          }}>{t('go_to_menu')}</button>
        </div>
      </div>
    );
  }

  // Group items by restaurant
  const grouped = {};
  items.forEach(item => {
    let key;
    if (item.restaurant_name) {
      // Localize the restaurant name for grouping key
      key = getLocalizedField({
        name: item.restaurant_name,
        name_uz: item.restaurant_name_uz,
        name_en: item.restaurant_name_en
      }, 'name', language);
    } else {
      key = t('other');
    }
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(item);
  });
  const restaurantNames = Object.keys(grouped);
  const restaurantCount = getDistinctRestaurantCount();

  return (
    <div className="fade-in" style={{ background: '#07070d', minHeight: '100vh' }}>
      <Header title={t('cart')} showBack />

      <div style={{ padding: '8px 16px' }}>
        {restaurantNames.map(rName => (
          <div key={rName}>
            {restaurantNames.length > 1 && (
              <div style={{
                fontSize: '13px', fontWeight: '700', color: '#c4b5fd',
                padding: '10px 0 8px', display: 'flex', alignItems: 'center', gap: '6px',
              }}>
                🏪 {rName}
              </div>
            )}
            {grouped[rName].map((item, i) => (
              <div key={item.id} style={{
                display: 'flex', gap: '12px', padding: '14px',
                marginBottom: '10px', borderRadius: '20px',
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(40px) saturate(180%)',
                WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                border: '0.5px solid rgba(255,255,255,0.07)',
                alignItems: 'center', animation: `fadeInUp 0.3s ease ${i * 0.05}s both`,
                boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
              }}>
                <img src={item.image_url || ''} alt={item.name} style={{
                  width: '70px', height: '70px', borderRadius: '16px', objectFit: 'cover',
                  background: 'rgba(255,255,255,0.04)', flexShrink: 0,
                }} onError={e => { e.target.style.display = 'none'; }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '2px', color: '#f2f2f7' }}>{getLocalizedField(item, 'name', language)}</div>
                  {item.weight && <div style={{ fontSize: '11px', color: '#8e8e93' }}>{formatWeight(item.weight, language)}</div>}
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#c4b5fd', marginTop: '4px' }}>
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>

                {/* Quantity + delete */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '3px',
                    border: '0.5px solid rgba(255,255,255,0.06)',
                  }}>
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{
                      width: '28px', height: '28px', borderRadius: '8px', border: 'none',
                      background: 'rgba(255,255,255,0.08)', color: '#f2f2f7', fontSize: '16px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>−</button>
                    <span style={{ minWidth: '18px', textAlign: 'center', fontSize: '14px', fontWeight: '700', color: '#f2f2f7' }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{
                      width: '28px', height: '28px', borderRadius: '8px', border: 'none',
                      background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff', fontSize: '16px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(139,124,247,0.3)',
                    }}>+</button>
                  </div>
                  <button onClick={() => removeItem(item.id)} style={{
                    border: '0.5px solid rgba(255,107,107,0.12)',
                    background: 'rgba(255,107,107,0.08)',
                    color: '#ff6b6b',
                    fontSize: '11px', fontWeight: '500',
                    borderRadius: '8px', padding: '3px 10px',
                  }}>{t('delete_btn')}</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{
        margin: '8px 16px', padding: '20px', borderRadius: '22px',
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        border: '0.5px solid rgba(255,255,255,0.08)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
          <span style={{ color: '#8e8e93' }}>{t('subtotal')}</span>
          <span style={{ color: '#f2f2f7' }}>{formatPrice(getSubtotal())}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '14px' }}>
          <span style={{ color: '#8e8e93' }}>{t('delivery')}</span>
          <span style={{ color: '#f2f2f7' }}>{formatPrice(getDeliveryFee())}</span>
        </div>
        <div style={{ fontSize: '11px', color: '#8e8e93', marginBottom: '12px' }}>
          {restaurantCount === 1
            ? t('delivery_1')
            : restaurantCount === 2
              ? t('delivery_2')
              : t('delivery_n', { count: restaurantCount })}
        </div>
        <div style={{
          display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700',
          paddingTop: '12px', borderTop: '0.5px solid rgba(255,255,255,0.07)',
        }}>
          <span style={{ color: '#f2f2f7' }}>{t('total')}</span>
          <span style={{ color: '#c4b5fd' }}>{formatPrice(getTotal())}</span>
        </div>
      </div>

      <div style={{ padding: '8px 16px 16px' }}>
        <button onClick={() => navigate('/checkout')} style={{
          width: '100%', padding: '16px', borderRadius: '16px', border: 'none',
          background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff',
          fontSize: '16px', fontWeight: '700',
          boxShadow: '0 4px 20px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
          transition: 'transform 0.15s',
        }}>
          {t('checkout')} · {formatPrice(getTotal())}
        </button>
      </div>

      <div style={{ height: 16 }} />
    </div>
  );
}
