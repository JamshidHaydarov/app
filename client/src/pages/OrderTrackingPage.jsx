import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { useOrderStore } from '../store/useOrderStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { formatDate } from '../utils/formatDate.js';
import { useTranslation } from '../i18n/useTranslation.js';

const steps = [
  { key: 'pending', labelKey: 'step_pending', icon: '⏳' },
  { key: 'confirmed', labelKey: 'step_confirmed', icon: '✅' },
  { key: 'preparing', labelKey: 'step_preparing', icon: '👨‍🍳' },
  { key: 'delivering', labelKey: 'step_delivering', icon: '🚗' },
  { key: 'delivered', labelKey: 'step_delivered', icon: '🎉' },
];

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
  cancelBtn: {
    background: 'rgba(255,107,107,0.06)',
    border: '0.5px solid rgba(255,107,107,0.1)',
    color: '#ff6b6b',
    cursor: 'pointer',
  },
  stepActive: {
    background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
    boxShadow: '0 4px 12px rgba(139,124,247,0.2)',
  },
  stepInactive: {
    background: 'rgba(255,255,255,0.04)',
    border: '0.5px solid rgba(255,255,255,0.07)',
  },
  lineActive: 'linear-gradient(180deg, #8b7cf7, #a78bfa)',
  lineInactive: 'rgba(255,255,255,0.04)',
};

export default function OrderTrackingPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentOrder, isLoading, fetchOrder, cancelOrder, confirmDelivery } = useOrderStore();

  useEffect(() => {
    fetchOrder(id);
    const iv = setInterval(() => fetchOrder(id), 15000);
    return () => clearInterval(iv);
  }, [id]);

  if (isLoading && !currentOrder) return <><Header title={t('order')} showBack /><Spinner /></>;
  if (!currentOrder) return (
    <><Header title={t('order')} showBack />
      <div style={{ textAlign: 'center', padding: '40px', color: '#8e8e93' }}>{t('order_not_found')}</div>
    </>
  );

  const order = currentOrder;
  const isCancelled = order.status === 'cancelled';
  const stepIdx = steps.findIndex(s => s.key === order.status);

  return (
    <div className="fade-in" style={{ paddingBottom: '80px' }}>
      <Header title={`${t('order')} #${order.id}`} showBack />
      <div style={{ textAlign: 'center', padding: '16px' }}>
        <Badge status={order.status} />
        {order.estimated_delivery && !isCancelled && order.status !== 'delivered' && (
          <div style={{ marginTop: '8px', fontSize: '13px', color: '#8e8e93' }}>
            {t('delivery_approx')} {formatDate(order.estimated_delivery)}
          </div>
        )}
      </div>
      {!isCancelled && (
        <div style={{ padding: '0 24px 20px' }}>
          {steps.map((step, i) => {
            const active = i <= stepIdx;
            const isLast = i === steps.length - 1;
            return (
              <div key={step.key} style={{
                display: 'flex', gap: '14px',
                paddingBottom: isLast ? 0 : '20px', position: 'relative',
              }}>
                {/* Step circle */}
                <div style={{
                  width: '38px', height: '38px', borderRadius: '50%',
                  flexShrink: 0, zIndex: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px',
                  ...(active ? glass.stepActive : glass.stepInactive),
                  transition: 'all 0.3s',
                }}>{step.icon}</div>

                {/* Connector line */}
                {!isLast && (
                  <div style={{
                    position: 'absolute', left: '18px', top: '38px',
                    bottom: 0, width: '2px', borderRadius: '1px',
                    background: active && i < stepIdx
                      ? glass.lineActive
                      : glass.lineInactive,
                  }} />
                )}

                {/* Label */}
                <div style={{
                  paddingTop: '8px', fontSize: '14px',
                  fontWeight: active ? '600' : '400',
                  color: active ? '#f2f2f7' : '#8e8e93',
                }}>{t(step.labelKey)}</div>
              </div>
            );
          })}
        </div>
      )}
      <div style={{
        margin: '0 16px 12px', padding: '18px',
        ...glass.card,
      }}>
        <h4 style={{ fontSize: '15px', fontWeight: '600', color: '#f2f2f7', marginBottom: '12px' }}>
          {t('contents')}
        </h4>
        {order.items?.map(item => (
          <div key={item.id} style={{
            display: 'flex', justifyContent: 'space-between',
            marginBottom: '6px', fontSize: '13px',
          }}>
            <span style={{ color: '#8e8e93' }}>{item.product_name} x{item.quantity}</span>
            <span style={{ color: '#f2f2f7' }}>{formatPrice(item.subtotal)}</span>
          </div>
        ))}
        <div style={{
          borderTop: '0.5px solid rgba(255,255,255,0.06)',
          marginTop: '10px', paddingTop: '10px',
          display: 'flex', justifyContent: 'space-between',
          fontWeight: '700', fontSize: '16px',
        }}>
          <span style={{ color: '#f2f2f7' }}>{t('total')}</span>
          <span style={{ color: '#c4b5fd' }}>{formatPrice(order.total)}</span>
        </div>
      </div>
      <div style={{
        margin: '0 16px 12px', padding: '18px',
        ...glass.card,
      }}>
        <h4 style={{ fontSize: '15px', fontWeight: '600', color: '#f2f2f7', marginBottom: '8px' }}>
          📍 {t('address')}
        </h4>
        <div style={{ fontSize: '14px', color: '#8e8e93' }}>
          {order.address_street}{order.address_apartment ? `, ${t('apt_short')} ${order.address_apartment}` : ''}
        </div>
      </div>
      {!isCancelled && order.status !== 'delivered' && (
        <div style={{ padding: '8px 16px 12px' }}>
          {order.status === 'delivering' ? (
            <button onClick={() => {
              if (window.confirm(t('confirm_delivery_q'))) confirmDelivery(order.id);
            }} style={{
              width: '100%', padding: '16px',
              ...glass.primaryBtn,
              borderRadius: '14px',
              fontSize: '16px',
            }}>{t('confirm_delivery')}</button>
          ) : ['pending', 'confirmed'].includes(order.status) ? (
            <button onClick={() => {
              if (window.confirm(t('cancel_order_q'))) { cancelOrder(order.id); navigate('/orders'); }
            }} style={{
              width: '100%', padding: '14px', borderRadius: '14px',
              ...glass.cancelBtn,
              fontSize: '15px', fontWeight: '600',
            }}>{t('cancel_order')}</button>
          ) : null}
        </div>
      )}
    </div>
  );
}
