import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAdminStore } from '../../store/useAdminStore';
import Spinner from '../../components/ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { products, categories, restaurants, fetchProducts, fetchCategories, fetchRestaurants, createProduct, updateProduct, isSuperAdmin, adminRestaurantId } = useAdminStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    category_id: '', restaurant_id: '', name: '', name_uz: '', name_en: '', description: '', description_uz: '', description_en: '', price: '', old_price: '',
    image_url: '', weight: '', calories: '', is_popular: false, is_available: true,
  });

  useEffect(() => {
    if (categories.length === 0) fetchCategories();
    if (restaurants.length === 0) fetchRestaurants();
    if (isEdit && products.length === 0) fetchProducts();
    if (!isEdit && adminRestaurantId) {
      setForm(f => ({ ...f, restaurant_id: adminRestaurantId }));
    }
  }, []);

  useEffect(() => {
    if (isEdit && products.length > 0) {
      const product = products.find(p => p.id === Number(id));
      if (product) {
        setForm({
          category_id: product.category_id || '',
          restaurant_id: product.restaurant_id || '',
          name: product.name || '',
          name_uz: product.name_uz || '',
          name_en: product.name_en || '',
          description: product.description || '',
          description_uz: product.description_uz || '',
          description_en: product.description_en || '',
          price: product.price ? String(product.price / 100) : '',
          old_price: product.old_price ? String(product.old_price / 100) : '',
          image_url: product.image_url || '',
          weight: product.weight || '',
          calories: product.calories ? String(product.calories) : '',
          is_popular: Boolean(product.is_popular),
          is_available: Boolean(product.is_available),
        });
      }
    }
  }, [isEdit, products, id]);

  const handleChange = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.category_id) {
      alert(t('fill_required'));
      return;
    }
    setLoading(true);
    try {
      const data = {
        ...form,
        price: Math.round(Number(form.price) * 100),
        old_price: form.old_price ? Math.round(Number(form.old_price) * 100) : null,
        calories: form.calories ? Number(form.calories) : null,
        is_popular: form.is_popular ? 1 : 0,
        is_available: form.is_available ? 1 : 0,
      };
      if (isEdit) {
        await updateProduct(Number(id), data);
      } else {
        await createProduct(data);
      }
      navigate('/admin/products');
    } catch (e) {
      alert(e.response?.data?.error || t('save_error'));
    }
    setLoading(false);
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: '14px', border: 'none',
    background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  };
  const labelStyle = { fontSize: '12px', color: 'var(--color-hint)', marginBottom: '6px', display: 'block' };

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button onClick={() => navigate('/admin/products')} style={{
          padding: '8px 12px', borderRadius: '10px', border: 'none',
          background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
          fontSize: '14px', cursor: 'pointer',
        }}>&larr;</button>
        <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700' }}>
          {isEdit ? t('edit_product') : t('new_product')}
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={labelStyle}>{t('category_required')}</label>
          <select value={form.category_id} onChange={e => handleChange('category_id', e.target.value)} style={inputStyle}>
            <option value="">{t('select_category')}</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>

        <div>
          <label style={labelStyle}>{t('restaurant_label')}</label>
          {isSuperAdmin ? (
            <select value={form.restaurant_id} onChange={e => handleChange('restaurant_id', e.target.value)} style={inputStyle}>
              <option value="">{t('no_restaurant')}</option>
              {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          ) : (
            <input
              value={restaurants.find(r => r.id === adminRestaurantId)?.name || ''}
              disabled
              style={{ ...inputStyle, opacity: 0.6 }}
            />
          )}
        </div>

        <div>
          <label style={labelStyle}>{t('name_required')} (RU)</label>
          <input value={form.name} onChange={e => handleChange('name', e.target.value)} style={inputStyle} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>Название (UZ)</label>
            <input value={form.name_uz} onChange={e => handleChange('name_uz', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Название (EN)</label>
            <input value={form.name_en} onChange={e => handleChange('name_en', e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>{t('description')} (RU)</label>
          <textarea value={form.description} onChange={e => handleChange('description', e.target.value)}
            rows={3}
            style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>Описание (UZ)</label>
            <textarea value={form.description_uz} onChange={e => handleChange('description_uz', e.target.value)}
              rows={2} style={{ ...inputStyle, resize: 'vertical', minHeight: '60px' }} />
          </div>
          <div>
            <label style={labelStyle}>Описание (EN)</label>
            <textarea value={form.description_en} onChange={e => handleChange('description_en', e.target.value)}
              rows={2} style={{ ...inputStyle, resize: 'vertical', minHeight: '60px' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>{t('price_label')}</label>
            <input type="number" value={form.price} onChange={e => handleChange('price', e.target.value)}
              placeholder="45000" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{t('old_price_label')}</label>
            <input type="number" value={form.old_price} onChange={e => handleChange('old_price', e.target.value)}
              placeholder="55000" style={inputStyle} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>{t('image_url')}</label>
          <input value={form.image_url} onChange={e => handleChange('image_url', e.target.value)}
            placeholder="https://example.com/image.jpg" style={inputStyle} />
        </div>

        {form.image_url && (
          <div style={{ borderRadius: '14px', overflow: 'hidden', background: 'rgba(255,255,255,0.04)' }}>
            <img src={form.image_url} alt="Preview" style={{ width: '100%', height: '160px', objectFit: 'cover' }}
              onError={e => e.target.style.display = 'none'} />
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>{t('weight_label')}</label>
            <input value={form.weight} onChange={e => handleChange('weight', e.target.value)}
              style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{t('calories_label')}</label>
            <input type="number" value={form.calories} onChange={e => handleChange('calories', e.target.value)}
              placeholder="320" style={inputStyle} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => handleChange('is_available', !form.is_available)} style={{
            flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
            background: form.is_available ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
            color: form.is_available ? '#00b894' : '#d63031',
          }}>{form.is_available ? t('available') : t('hidden')}</button>

          <button onClick={() => handleChange('is_popular', !form.is_popular)} style={{
            flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
            background: form.is_popular ? 'rgba(253,203,110,0.15)' : 'rgba(255,255,255,0.06)',
            color: form.is_popular ? '#fdcb6e' : 'var(--color-hint)',
          }}>{form.is_popular ? '⭐ ' + t('popular_product') : t('regular')}</button>
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: '14px', borderRadius: '14px', border: 'none',
          background: 'linear-gradient(135deg, #6c5ce7, #a855f7)', color: '#fff',
          fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.6 : 1, marginTop: '8px',
        }}>
          {loading ? t('saving_dots') : (isEdit ? t('save_changes') : t('create_product'))}
        </button>
      </div>
    </div>
  );
}
