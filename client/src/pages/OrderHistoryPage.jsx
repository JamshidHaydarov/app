import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { useOrderStore } from '../store/useOrderStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { formatDate } from '../utils/formatDate.js';
import { useTranslation } from '../i18n/useTranslation.js';

const glass = {
  card: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '0.5px solid rgba(255,255,255,0.07)',
    borderRadius: '20px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  primaryBtn: {
    background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
    borderRadius: '14px',
    border: 'none',
    boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
    color: '#fff',
    fontWeight: '700',
    cursor: 'pointer',
  },
};

export default function OrderHistoryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { orders, isLoading, fetchOrders, confirmDelivery } = useOrderStore();

  useEffect(() => { fetchOrders(); }, []);

  if (isLoading) return <><Header title={t('my_orders')} showBack /><Spinner /></>;

  return (
    <div className="fade-in">
      <Header title={t('my_orders')} showBack />
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 16px' }}>
          <div style={{ fontSize: '60px', marginBottom: '16px' }}>📦</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#f2f2f7', marginBottom: '8px' }}>{t('no_orders')}</div>
          <div style={{ fontSize: '14px', color: '#8e8e93' }}>{t('place_first_order')}</div>
        </div>
      ) : (
        <div style={{ padding: '8px 16px' }}>
          {orders.map((order, i) => (
            <div key={order.id} onClick={() => navigate(`/orders/${order.id}`)} style={{
              padding: '18px', marginBottom: '10px', cursor: 'pointer',
              ...glass.card,
              animation: `fadeInUp 0.3s ease ${i * 0.05}s both`,
              transition: 'transform 0.15s',
            }}>
              {/* Header row */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '8px',
              }}>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#f2f2f7' }}>
                  {t('order_number')} #{order.id}
                </span>
                <Badge status={order.status} />
              </div>

              {/* Items */}
              <div style={{
                fontSize: '13px', color: '#8e8e93',
                marginBottom: '8px', lineHeight: 1.4,
              }}>
                {order.items?.map(i => `${i.product_name} x${i.quantity}`).join(', ')}
              </div>

              {/* Footer row */}
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: '12px', color: '#8e8e93' }}>
                  {formatDate(order.created_at)}
                </span>
                <span style={{ fontSize: '16px', fontWeight: '700', color: '#c4b5fd' }}>
                  {formatPrice(order.total)}
                </span>
              </div>

              {/* Confirm delivery */}
              {order.status === 'delivering' && (
                <button onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(t('confirm_delivery_q'))) confirmDelivery(order.id);
                }} style={{
                  width: '100%', marginTop: '12px', padding: '12px',
                  ...glass.primaryBtn,
                  fontSize: '14px',
                }}>{t('confirm_delivery')}</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
