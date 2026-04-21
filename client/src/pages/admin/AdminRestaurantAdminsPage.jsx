import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../../store/useAdminStore';
import { useTranslation } from '../../i18n/useTranslation.js';

export default function AdminRestaurantAdminsPage() {
  const { restaurantAdmins, restaurants, fetchRestaurantAdmins, fetchRestaurants, addRestaurantAdmin, removeRestaurantAdmin } = useAdminStore();
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ user_id: '', restaurant_id: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRestaurantAdmins();
    if (restaurants.length === 0) fetchRestaurants();
  }, []);

  const handleAdd = async () => {
    if (!form.user_id || !form.restaurant_id) {
      alert(t('alert_admin_fields'));
      return;
    }
    setSaving(true);
    try {
      await addRestaurantAdmin({ user_id: Number(form.user_id), restaurant_id: Number(form.restaurant_id) });
      setShowForm(false);
      setForm({ user_id: '', restaurant_id: '' });
    } catch (e) {
      alert(e.response?.data?.error || t('error'));
    }
    setSaving(false);
  };

  const handleRemove = async (admin) => {
    const name = admin.first_name || admin.username || admin.user_id;
    if (confirm(`${t('delete_btn')} ${name}?`)) {
      try {
        await removeRestaurantAdmin(admin.id);
      } catch (e) {
        alert(e.response?.data?.error || t('error'));
      }
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: '14px', border: 'none',
    background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  };
  const labelStyle = { fontSize: '12px', color: 'var(--color-hint)', marginBottom: '6px', display: 'block' };

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700' }}>{t('restaurant_admins')}</h2>
        <button onClick={() => setShowForm(!showForm)} style={{
          padding: '8px 16px', borderRadius: '12px', border: 'none',
          background: showForm ? 'rgba(214,48,49,0.15)' : 'linear-gradient(135deg, #6c5ce7, #a855f7)',
          color: showForm ? '#d63031' : '#fff',
          fontSize: '13px', fontWeight: '600', cursor: 'pointer',
        }}>{showForm ? t('cancel') : t('add_btn')}</button>
      </div>

      {showForm && (
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px', padding: '16px', marginBottom: '16px',
        }}>
          <div style={{ marginBottom: '12px' }}>
            <label style={labelStyle}>{t('telegram_id')}</label>
            <input
              type="number"
              value={form.user_id}
              onChange={e => setForm(f => ({ ...f, user_id: e.target.value }))}
              placeholder="123456789"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: '12px' }}>
            <label style={labelStyle}>{t('restaurant_required')}</label>
            <select
              value={form.restaurant_id}
              onChange={e => setForm(f => ({ ...f, restaurant_id: e.target.value }))}
              style={inputStyle}
            >
              <option value="">{t('select_restaurant')}</option>
              {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <button onClick={handleAdd} disabled={saving} style={{
            width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
            background: 'linear-gradient(135deg, #6c5ce7, #a855f7)', color: '#fff',
            fontSize: '14px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.6 : 1,
          }}>
            {saving ? t('saving_dots') : t('assign_admin')}
          </button>
        </div>
      )}

      {restaurantAdmins.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-hint)' }}>
          {t('no_admins')}
        </div>
      ) : (
        restaurantAdmins.map(admin => (
          <div key={admin.id} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px', padding: '14px', marginBottom: '10px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text)' }}>
                {admin.first_name ? `${admin.first_name} ${admin.last_name || ''}`.trim() : `ID: ${admin.user_id}`}
              </div>
              {admin.username && (
                <div style={{ fontSize: '12px', color: '#a78bfa', marginTop: '2px' }}>@{admin.username}</div>
              )}
              <div style={{ fontSize: '12px', color: 'var(--color-hint)', marginTop: '4px' }}>
                {admin.restaurant_name}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-hint)', marginTop: '2px' }}>
                TG ID: {admin.user_id}
              </div>
            </div>
            <button onClick={() => handleRemove(admin)} style={{
              padding: '6px 12px', borderRadius: '10px', border: 'none',
              background: 'rgba(214,48,49,0.15)', color: '#d63031',
              fontSize: '12px', fontWeight: '600', cursor: 'pointer',
            }}>{t('delete_btn')}</button>
          </div>
        ))
      )}
    </div>
  );
}
