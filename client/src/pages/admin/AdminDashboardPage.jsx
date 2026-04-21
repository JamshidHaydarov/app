import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../../store/useAdminStore';
import { formatPrice } from '../../utils/formatPrice';
import Spinner from '../../components/ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

export default function AdminDashboardPage() {
  const { stats, statsLoading, fetchStats, isSuperAdmin, adminRestaurantId, restaurants } = useAdminStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    fetchStats();
  }, []);

  if (statsLoading || !stats) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><Spinner /></div>;
  }

  const restaurantName = !isSuperAdmin ? restaurants.find(r => r.id === adminRestaurantId)?.name : null;

  const cards = [
    { label: t('total_orders'), value: stats.total_orders, icon: '📦', color: '#6c5ce7' },
    { label: t('revenue'), value: formatPrice(stats.total_revenue), icon: '💰', color: '#00b894' },
    { label: t('today_orders'), value: stats.today_orders, icon: '📋', color: '#0984e3' },
    { label: t('today_revenue'), value: formatPrice(stats.today_revenue), icon: '💵', color: '#00cec9' },
    { label: t('pending_orders'), value: stats.pending_orders, icon: '⏳', color: '#fdcb6e', onClick: () => navigate('/admin/orders') },
    ...(isSuperAdmin ? [{ label: t('users_count'), value: stats.total_users, icon: '👤', color: '#a29bfe' }] : []),
    { label: t('products_count'), value: stats.total_products, icon: '🍽️', color: '#fd79a8' },
  ];

  const statusLabels = {
    pending: t('status_pending'), confirmed: t('status_confirmed'), preparing: t('status_preparing'),
    delivering: t('status_delivering'), delivered: t('status_delivered'), cancelled: t('status_cancelled'),
  };
  const statusColors = {
    pending: '#fdcb6e', confirmed: '#6c5ce7', preparing: '#fd79a8',
    delivering: '#e17055', delivered: '#00b894', cancelled: '#d63031',
  };

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>
        {restaurantName ? `${t('dashboard')} — ${restaurantName}` : t('dashboard')}
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '24px' }}>
        {cards.map((card, i) => (
          <div key={i} onClick={card.onClick} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '18px', padding: '16px',
            cursor: card.onClick ? 'pointer' : 'default',
            gridColumn: i === cards.length - 1 && cards.length % 2 !== 0 ? 'span 2' : undefined,
          }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: '700', color: card.color }}>{card.value}</div>
            <div style={{ fontSize: '12px', color: 'var(--color-hint)', marginTop: '4px' }}>{card.label}</div>
          </div>
        ))}
      </div>

      {stats.orders_by_status?.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '18px', padding: '16px', marginBottom: '24px',
        }}>
          <h3 style={{ color: 'var(--color-text)', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>
            {t('orders_by_status')}
          </h3>
          {stats.orders_by_status.map(s => (
            <div key={s.status} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
              <span style={{ fontSize: '13px', color: statusColors[s.status] || 'var(--color-hint)' }}>
                {statusLabels[s.status] || s.status}
              </span>
              <span style={{ fontSize: '15px', fontWeight: '600', color: 'var(--color-text)' }}>{s.count}</span>
            </div>
          ))}
        </div>
      )}

      {stats.popular_products?.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '18px', padding: '16px',
        }}>
          <h3 style={{ color: 'var(--color-text)', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>
            {t('top_products')}
          </h3>
          {stats.popular_products.map((p, i) => (
            <div key={p.id} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
              <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-hint)', width: '20px' }}>{i + 1}</span>
              <img src={p.image_url} alt="" style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-text)' }}>{p.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--color-hint)' }}>{t('sold')}: {p.total_sold}</div>
              </div>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#00b894' }}>{formatPrice(p.total_revenue)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
