import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../../store/useAdminStore';
import { formatPrice } from '../../utils/formatPrice';
import Spinner from '../../components/ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

export default function AdminProductsPage() {
  const { products, productsLoading, categories, restaurants, fetchProducts, fetchCategories, fetchRestaurants, updateProduct, deleteProduct, isSuperAdmin } = useAdminStore();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [restaurantFilter, setRestaurantFilter] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchRestaurants();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProducts({ search: search || undefined, category_id: categoryFilter || undefined, restaurant_id: restaurantFilter || undefined });
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, categoryFilter, restaurantFilter]);

  const handleToggle = async (product, field) => {
    await updateProduct(product.id, { [field]: product[field] ? 0 : 1 });
  };

  const handleDelete = async (product) => {
    if (confirm(`${t('delete_btn')} "${product.name}"?`)) {
      try {
        await deleteProduct(product.id);
      } catch (e) {
        alert(e.response?.data?.error || t('delete_error'));
      }
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ color: 'var(--color-text)', fontSize: '20px', fontWeight: '700' }}>{t('products')}</h2>
        <button onClick={() => navigate('/admin/products/new')} style={{
          padding: '8px 16px', borderRadius: '12px', border: 'none',
          background: 'linear-gradient(135deg, #6c5ce7, #a855f7)', color: '#fff',
          fontSize: '13px', fontWeight: '600', cursor: 'pointer',
        }}>{t('add_btn')}</button>
      </div>

      <input
        value={search} onChange={e => setSearch(e.target.value)}
        placeholder={t('search_products')}
        style={{
          width: '100%', padding: '12px 16px', borderRadius: '14px', border: 'none',
          background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
          fontSize: '14px', marginBottom: '10px', boxSizing: 'border-box',
          outline: 'none',
        }}
      />

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{
          flex: 1, padding: '12px 16px', borderRadius: '14px', border: 'none',
          background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
          fontSize: '13px', outline: 'none',
        }}>
          <option value="">{t('all_categories')}</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {isSuperAdmin && (
          <select value={restaurantFilter} onChange={e => setRestaurantFilter(e.target.value)} style={{
            flex: 1, padding: '12px 16px', borderRadius: '14px', border: 'none',
            background: 'rgba(255,255,255,0.06)', color: 'var(--color-text)',
            fontSize: '13px', outline: 'none',
          }}>
            <option value="">{t('all_restaurants')}</option>
            {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        )}
      </div>

      {productsLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Spinner /></div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-hint)' }}>{t('products_not_found')}</div>
      ) : (
        products.map(p => (
          <div key={p.id} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px', padding: '12px', marginBottom: '10px',
            opacity: p.is_available ? 1 : 0.5,
          }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {p.image_url && (
                <img src={p.image_url} alt="" style={{ width: '56px', height: '56px', borderRadius: '12px', objectFit: 'cover' }} />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-hint)', marginTop: '2px' }}>
                  {p.category_name || t('no_category')}{p.restaurant_name ? ` · ${p.restaurant_name}` : ''}
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#a78bfa', marginTop: '4px' }}>
                  {formatPrice(p.price)}
                  {p.old_price && <span style={{ fontSize: '11px', color: 'var(--color-hint)', textDecoration: 'line-through', marginLeft: '6px' }}>{formatPrice(p.old_price)}</span>}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => handleToggle(p, 'is_available')} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: p.is_available ? 'rgba(0,184,148,0.15)' : 'rgba(214,48,49,0.15)',
                color: p.is_available ? '#00b894' : '#d63031',
              }}>{p.is_available ? t('available') : t('hidden')}</button>

              <button onClick={() => handleToggle(p, 'is_popular')} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: p.is_popular ? 'rgba(253,203,110,0.15)' : 'rgba(255,255,255,0.06)',
                color: p.is_popular ? '#fdcb6e' : 'var(--color-hint)',
              }}>{p.is_popular ? '⭐ ' + t('popular_product') : t('regular')}</button>

              <div style={{ flex: 1 }} />

              <button onClick={() => navigate(`/admin/products/${p.id}/edit`)} style={{
                padding: '5px 10px', borderRadius: '8px', border: 'none', fontSize: '11px', fontWeight: '600', cursor: 'pointer',
                background: 'rgba(108,92,231,0.15)', color: '#a78bfa',
              }}>{t('edit')}</button>

              <button onClick={() => handleDelete(p)} style={{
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
