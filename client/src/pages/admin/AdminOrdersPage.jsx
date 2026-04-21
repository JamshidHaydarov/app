import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../../store/useAdminStore';
import { formatPrice } from '../../utils/formatPrice';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { useTranslation } from '../../i18n/useTranslation.js';

const statusTabs = [
  { value: '', labelKey: 'status_tab_all' },
  { value: 'pending', labelKey: 'status_tab_pending' },
  { value: 'confirmed', labelKey: 'status_tab_confirmed' },
  { value: 'preparing', labelKey: 'status_tab_preparing' },
  { value: 'delivering', labelKey: 'status_tab_delivering' },
  { value: 'delivered', labelKey: 'status_tab_delivered' },
  { value: 'cancelled', labelKey: 'status_tab_cancelled' },
];

const nextActions = {
  pending: { labelKey: 'action_confirm', status: 'confirmed', color: '#6c5ce7' },
  confirmed: { labelKey: 'action_preparing', status: 'preparing', color: '#fd79a8' },
  preparing: { labelKey: 'action_deliver', status: 'delivering', color: '#e17055' },
  delivering: { labelKey: 'action_delivered', status: 'delivered', color: '#00b894' },
};

export default function AdminOrdersPage() {
  const { orders, ordersTotal, ordersLoading, fetchOrders, updateOrderStatus } = useAdminStore();
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
    fetchOrders({ status: statusFilter || undefined, page: 1 });
  }, [statusFilter]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchOrders({ status: statusFilter || undefined, page: nextPage });
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (e) {
      alert(e.response?.data?.error || t('error'));
    }
  };

  const handleCancel = async (orderId) => {
    if (confirm(t('cancel_order_q'))) {
      await handleStatusChange(orderId, 'cancelled');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>{t('orders')}</h2>

      {/* Status tabs */}
      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginBottom: '16px', paddingBottom: '4px' }}>
        {statusTabs.map(tab => (
          <button key={tab.value} onClick={() => setStatusFilter(tab.value)} style={{
            padding: '7px 14px', borderRadius: '10px', border: 'none', fontSize: '12px',
            fontWeight: statusFilter === tab.value ? '700' : '500', cursor: 'pointer', whiteSpace: 'nowrap',
            background: statusFilter === tab.value ? 'rgba(108,92,231,0.2)' : 'rgba(255,255,255,0.06)',
            color: statusFilter === tab.value ? '#a78bfa' : 'var(--color-hint)',
          }}>{t(tab.labelKey)}</button>
        ))}
      </div>

      {ordersLoading && orders.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Spinner /></div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-hint)' }}>{t('no_orders_admin')}</div>
      ) : (
        <>
          {orders.map(order => (
            <div key={order.id} style={{
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '16px', padding: '14px', marginBottom: '10px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--color-text)' }}>#{order.id}</span>
                <Badge status={order.status} />
              </div>

              {/* Customer */}
              <div style={{ fontSize: '12px', color: 'var(--color-hint)', marginBottom: '6px' }}>
                {order.first_name} {order.last_name}
                {order.username && <span> @{order.username}</span>}
                {(order.phone || order.user_phone) && <span> | {order.phone || order.user_phone}</span>}
              </div>

              {/* Items */}
              <div style={{ marginBottom: '8px' }}>
                {order.items?.map(item => (
                  <div key={item.id} style={{ fontSize: '12px', color: 'var(--color-text)', padding: '2px 0' }}>
                    {item.product_name} x{item.quantity}
                    <span style={{ color: 'var(--color-hint)', marginLeft: '8px' }}>{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {/* Address */}
              {order.address_street && (
                <div style={{ fontSize: '11px', color: 'var(--color-hint)', marginBottom: '8px' }}>
                  {order.address_street}{order.address_apartment ? `, ${order.address_apartment}` : ''}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', color: 'var(--color-hint)' }}>{formatDate(order.created_at)}</span>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#a78bfa' }}>{formatPrice(order.total)}</span>
              </div>

              {/* Action buttons */}
              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  {nextActions[order.status] && (
                    <button onClick={() => handleStatusChange(order.id, nextActions[order.status].status)} style={{
                      flex: 1, padding: '8px', borderRadius: '10px', border: 'none', fontSize: '12px',
                      fontWeight: '600', cursor: 'pointer',
                      background: `${nextActions[order.status].color}22`,
                      color: nextActions[order.status].color,
                    }}>{t(nextActions[order.status].labelKey)}</button>
                  )}
                  <button onClick={() => handleCancel(order.id)} style={{
                    padding: '8px 12px', borderRadius: '10px', border: 'none', fontSize: '12px',
                    fontWeight: '600', cursor: 'pointer',
                    background: 'rgba(214,48,49,0.15)', color: '#d63031',
                  }}>{t('cancel_btn')}</button>
                </div>
              )}
            </div>
          ))}

          {orders.length < ordersTotal && (
            <button onClick={loadMore} style={{
              width: '100%', padding: '12px', borderRadius: '14px', border: 'none',
              background: 'rgba(255,255,255,0.06)', color: 'var(--color-hint)',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginTop: '8px',
            }}>
              {ordersLoading ? t('loading') : t('load_more')}
            </button>
          )}
        </>
      )}
    </div>
  );
}
