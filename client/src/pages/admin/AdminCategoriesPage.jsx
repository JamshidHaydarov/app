import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../../store/useAdminStore';
import Spinner from '../../components/ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

const emptyForm = { name: '', name_uz: '', name_en: '', icon: '', image_url: '', is_active: true };

export default function AdminCategoriesPage() {
  const { categories, categoriesLoading, fetchCategories, createCategory, updateCategory, deleteCategory, reorderCategories } = useAdminStore();
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => { setEditId(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (cat) => {
    setEditId(cat.id);
    setForm({ name: cat.name || '', name_uz: cat.name_uz || '', name_en: cat.name_en || '', icon: cat.icon || '', image_url: cat.image_url || '', is_active: Boolean(cat.is_active) });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditId(null); };

  const handleSave = async () => {
    if (!form.name) { alert(t('enter_name')); return; }
    try {
      if (editId) {
        await updateCategory(editId, form);
      } else {
        await createCategory(form);
      }
      closeForm();
    } catch (e) {
      alert(e.response?.data?.error || t('error'));
    }
  };

  const handleDelete = async (cat) => {
    if (confirm(`${t('delete_btn')} "${cat.name}"?`)) {
      try {
        await deleteCategory(cat.id);
      } catch (e) {
        alert(e.response?.data?.error || t('error'));
      }
    }
  };

  const handleMove = async (index, direction) => {
    const newCats = [...categories];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newCats.length) return;
    [newCats[index], newCats[targetIndex]] = [newCats[targetIndex], newCats[index]];
    const order = newCats.map((c, i) => ({ id: c.id, sort_order: i + 1 }));
    await reorderCategories(order);
  };

  const handleToggleActive = async (cat) => {
    await updateCategory(cat.id, { is_active: cat.is_active ? 0 : 1 });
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
        <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700' }}>{t('categories')}</h2>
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
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ color: 'var(--color-text)', fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>
              {editId ? t('edit_modal') : t('new_category')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={labelStyle}>{t('name_required')} (RU)</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Название (UZ)</label>
                  <input value={form.name_uz} onChange={e => setForm(f => ({ ...f, name_uz: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Название (EN)</label>
                  <input value={form.name_en} onChange={e => setForm(f => ({ ...f, name_en: e.target.value }))} style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>{t('icon_label')}</label>
                <input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))}
                  placeholder="🍕" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>{t('image_url')}</label>
                <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                  placeholder="https://..." style={inputStyle} />
              </div>
              <button onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))} style={{
                padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                background: form.is_active ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
                color: form.is_active ? '#00b894' : '#d63031',
              }}>{form.is_active ? t('active_f') : t('inactive_f')}</button>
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

      {categoriesLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Spinner /></div>
      ) : categories.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-hint)' }}>{t('no_categories')}</div>
      ) : (
        categories.map((cat, index) => (
          <div key={cat.id} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px', padding: '12px 14px', marginBottom: '10px',
            opacity: cat.is_active ? 1 : 0.5,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '28px' }}>{cat.icon || '📁'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '15px', fontWeight: '600', color: 'var(--color-text)' }}>{cat.name}</div>
                <div style={{ fontSize: '11px', color: 'var(--color-hint)', marginTop: '2px' }}>
                  {cat.product_count || 0} {t('products_label')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '4px', flexDirection: 'column' }}>
                <button onClick={() => handleMove(index, -1)} disabled={index === 0} style={{
                  padding: '2px 8px', borderRadius: '6px', border: 'none', fontSize: '12px', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.06)', color: 'var(--color-hint)',
                  opacity: index === 0 ? 0.3 : 1,
                }}>▲</button>
                <button onClick={() => handleMove(index, 1)} disabled={index === categories.length - 1} style={{
                  padding: '2px 8px', borderRadius: '6px', border: 'none', fontSize: '12px', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.06)', color: 'var(--color-hint)',
                  opacity: index === categories.length - 1 ? 0.3 : 1,
                }}>▼</button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              <button onClick={() => handleToggleActive(cat)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: cat.is_active ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
                color: cat.is_active ? '#00b894' : '#d63031',
              }}>{cat.is_active ? t('active_f') : t('hidden_f')}</button>
              <div style={{ flex: 1 }} />
              <button onClick={() => openEdit(cat)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: 'rgba(108,92,231,0.15)', color: '#a78bfa',
              }}>{t('edit')}</button>
              <button onClick={() => handleDelete(cat)} style={{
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
