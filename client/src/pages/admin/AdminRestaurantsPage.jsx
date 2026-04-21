import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../../store/useAdminStore';
import Spinner from '../../components/ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

const emptyForm = { name: '', description: '', cuisine_type: '', telegram_chat_id: '', image_url: '', logo_url: '', rating: '4.5', delivery_time: '30-45', min_order: '', is_active: true };

export default function AdminRestaurantsPage() {
  const { restaurants, restaurantsLoading, fetchRestaurants, createRestaurant, updateRestaurant, deleteRestaurant } = useAdminStore();
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchRestaurants(); }, []);

  const openCreate = () => { setEditId(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (r) => {
    setEditId(r.id);
    setForm({
      name: r.name, description: r.description || '', cuisine_type: r.cuisine_type || '',
      telegram_chat_id: r.telegram_chat_id || '',
      image_url: r.image_url || '', logo_url: r.logo_url || '',
      rating: r.rating ? String(r.rating) : '4.5',
      delivery_time: r.delivery_time || '30-45',
      min_order: r.min_order ? String(r.min_order / 100) : '',
      is_active: Boolean(r.is_active),
    });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditId(null); };

  const handleSave = async () => {
    if (!form.name) { alert(t('enter_name')); return; }
    try {
      const data = {
        ...form,
        rating: form.rating ? Number(form.rating) : 4.5,
        min_order: form.min_order ? Math.round(Number(form.min_order) * 100) : 0,
      };
      if (editId) {
        await updateRestaurant(editId, data);
      } else {
        await createRestaurant(data);
      }
      closeForm();
    } catch (e) {
      alert(e.response?.data?.error || t('error'));
    }
  };

  const handleDelete = async (r) => {
    if (confirm(`${t('delete_btn')} "${r.name}"?`)) {
      try {
        await deleteRestaurant(r.id);
      } catch (e) {
        alert(e.response?.data?.error || t('error'));
      }
    }
  };

  const handleToggleActive = async (r) => {
    await updateRestaurant(r.id, { is_active: r.is_active ? 0 : 1 });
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
        <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700' }}>{t('restaurants')}</h2>
        <button onClick={openCreate} style={{
          padding: '8px 16px', borderRadius: '12px', border: 'none',
          background: 'linear-gradient(135deg, #6c5ce7, #a855f7)', color: '#fff',
          fontSize: '13px', fontWeight: '600', cursor: 'pointer',
        }}>{t('add_btn')}</button>
      </div>

      {/* Modal form */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        }} onClick={closeForm}>
          <div style={{
            width: '100%', maxWidth: '480px', background: 'var(--color-bg-secondary)',
            borderRadius: '20px 20px 0 0', padding: '24px 16px 32px',
            maxHeight: '85vh', overflowY: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: 'var(--color-text)', fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>
              {editId ? t('edit_modal') : t('new_restaurant')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={labelStyle}>{t('name_required')}</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Nurafshon" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>{t('description')}</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
              </div>
              <div>
                <label style={labelStyle}>{t('cuisine_type')}</label>
                <input value={form.cuisine_type} onChange={e => setForm(f => ({ ...f, cuisine_type: e.target.value }))}
                  placeholder="" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Telegram Chat ID (Группа)</label>
                <input value={form.telegram_chat_id} onChange={e => setForm(f => ({ ...f, telegram_chat_id: e.target.value }))}
                  placeholder="-100123456789" style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>{t('rating_label')}</label>
                  <input type="number" step="0.1" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))}
                    placeholder="4.5" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>{t('delivery_time')}</label>
                  <input value={form.delivery_time} onChange={e => setForm(f => ({ ...f, delivery_time: e.target.value }))}
                    placeholder="30-45" style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>{t('min_order')}</label>
                <input type="number" value={form.min_order} onChange={e => setForm(f => ({ ...f, min_order: e.target.value }))}
                  placeholder="15000" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>{t('image_url')}</label>
                <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                  placeholder="https://..." style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>{t('logo_url')}</label>
                <input value={form.logo_url} onChange={e => setForm(f => ({ ...f, logo_url: e.target.value }))}
                  placeholder="https://..." style={inputStyle} />
              </div>
              <button onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))} style={{
                padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                background: form.is_active ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
                color: form.is_active ? '#00b894' : '#d63031',
              }}>{form.is_active ? t('active_m') : t('inactive_m')}</button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={closeForm} style={{
                  flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)', fontSize: '14px', fontWeight: '600',
                }}>{t('cancel')}</button>
                <button onClick={handleSave} style={{
                  flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                  background: 'linear-gradient(135deg, #6c5ce7, #a855f7)', color: '#fff', fontSize: '14px', fontWeight: '700',
                }}>{t('save')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {restaurantsLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Spinner /></div>
      ) : restaurants.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-hint)' }}>{t('no_restaurants')}</div>
      ) : (
        restaurants.map(r => (
          <div key={r.id} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px', padding: '12px 14px', marginBottom: '10px',
            opacity: r.is_active ? 1 : 0.5,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {r.logo_url ? (
                <img src={r.logo_url} alt="" style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '28px' }}>🏪</span>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: '600', color: 'var(--color-text)' }}>{r.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--color-hint)', marginTop: '2px' }}>
                  {r.cuisine_type} · {r.product_count || 0} {t('products_label')} 
                  {r.telegram_chat_id && ` · ID: ${r.telegram_chat_id}`}
                </div>
              </div>
              {r.rating && (
                <div style={{
                  padding: '4px 8px', borderRadius: '8px',
                  background: 'rgba(253,203,110,0.12)', color: '#fdcb6e',
                  fontSize: '12px', fontWeight: '600',
                }}>⭐ {r.rating}</div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <button onClick={() => handleToggleActive(r)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: r.is_active ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
                color: r.is_active ? '#00b894' : '#d63031',
              }}>{r.is_active ? t('active_m') : t('hidden_m')}</button>
              <div style={{ flex: 1 }} />
              <button onClick={() => openEdit(r)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: 'rgba(108,92,231,0.15)', color: '#a78bfa',
              }}>{t('edit')}</button>
              <button onClick={() => handleDelete(r)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: 'rgba(214,48,49,0.15)', color: '#d63031',
              }}>{t('delete_btn')}</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
