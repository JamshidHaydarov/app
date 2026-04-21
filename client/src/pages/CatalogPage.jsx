import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCatalogStore } from '../store/useCatalogStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { useFavoritesStore } from '../store/useFavoritesStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { useTranslation } from '../i18n/useTranslation.js';
import Header from '../components/layout/Header';
import Spinner from '../components/ui/Spinner';
import { getLocalizedField, formatWeight } from '../utils/localize.js';

export default function CatalogPage() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const {
    categories, products, selectedCategory, searchQuery, isLoading,
    fetchCategories, fetchProducts, setSelectedCategory, setSearchQuery,
  } = useCatalogStore();
  const cartStore = useCartStore();
  const addItem = cartStore.addItem;
  const updateQuantity = cartStore.updateQuantity;
  const items = cartStore.items;
  const favoriteIds = useFavoritesStore(s => s.favoriteIds);
  const toggleFav = useFavoritesStore(s => s.toggleFavorite);
  const [localSearch, setLocalSearch] = useState('');
  const [addedIds, setAddedIds] = useState(new Set());
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);

  const handleAdd = (e, product) => {
    e.stopPropagation();
    addItem(product);
    setAddedIds(prev => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedIds(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 1200);
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    if (categoryId) setSelectedCategory(Number(categoryId));
  }, [categoryId]);

  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(localSearch), 300);
    return () => clearTimeout(t);
  }, [localSearch]);

  useEffect(() => {
    const params = {};
    if (selectedCategory) params.category_id = selectedCategory;
    if (searchQuery) params.search = searchQuery;
    fetchProducts(params);
  }, [selectedCategory, searchQuery]);

  const selectedCatObj = categories.find(c => c.id === selectedCategory);
  const catName = selectedCatObj ? getLocalizedField(selectedCatObj, 'name', language) : '';

  return (
    <div className="fade-in" style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* Sticky header: title + search + categories */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(15,15,24,0.72)',
        backdropFilter: 'blur(50px) saturate(180%)',
        WebkitBackdropFilter: 'blur(50px) saturate(180%)',
        borderBottom: '0.5px solid rgba(255,255,255,0.06)',
        padding: '10px 16px 0',
      }}>
        {/* Title row -- only when inside a category */}
        {!!categoryId && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
            <button onClick={() => navigate(-1)} style={{
              width: '36px', height: '36px', borderRadius: '12px',
              border: '0.5px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(255,255,255,0.06)', color: '#f2f2f7', fontSize: '18px',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
              cursor: 'pointer',
            }}>{'\u2190'}</button>
            <span style={{ fontSize: '18px', fontWeight: '700', flex: 1, letterSpacing: '-0.3px', color: '#f2f2f7' }}>
              {catName}
            </span>
          </div>
        )}

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '10px' }}>
          <span style={{
            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
            fontSize: '15px', opacity: 0.4, pointerEvents: 'none',
          }}>{'\uD83D\uDD0D'}</span>
          <input
            type="text" placeholder={t('search_placeholder')}
            value={localSearch} onChange={e => setLocalSearch(e.target.value)}
            style={{
              width: '100%', padding: '11px 16px 11px 42px', borderRadius: '14px',
              border: '0.5px solid rgba(255,255,255,0.06)',
              background: 'rgba(255,255,255,0.04)', color: '#f2f2f7', fontSize: '15px', outline: 'none',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.08)',
            }}
          />
        </div>

        {/* Category pills */}
        <div style={{
          display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '10px',
          scrollbarWidth: 'none', marginLeft: '-16px', marginRight: '-16px', paddingLeft: '16px', paddingRight: '16px',
        }}>
        <button onClick={() => setSelectedCategory(null)} style={{
          padding: '9px 20px', borderRadius: '100px', whiteSpace: 'nowrap',
          fontSize: '13px', fontWeight: '600', transition: 'all 0.25s',
          cursor: 'pointer',
          ...(selectedCategory === null
            ? { background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff', boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)', border: 'none' }
            : { background: 'rgba(255,255,255,0.04)', color: '#8e8e93', border: '0.5px solid rgba(255,255,255,0.06)' }),
        }}>{t('all')}</button>
        {categories.map(cat => (
          <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} style={{
            padding: '9px 20px', borderRadius: '100px', whiteSpace: 'nowrap',
            fontSize: '13px', fontWeight: '600', transition: 'all 0.25s',
            cursor: 'pointer',
            ...(selectedCategory === cat.id
              ? { background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff', boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)', border: 'none' }
              : { background: 'rgba(255,255,255,0.04)', color: '#8e8e93', border: '0.5px solid rgba(255,255,255,0.06)' }),
          }}>{cat.icon} {getLocalizedField(cat, 'name', language)}</button>
        ))}
        </div>
      </div>

      {/* Product list -- glass cards */}
      {isLoading ? <Spinner /> : (
        <div style={{ padding: '0 16px' }}>
          {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#8e8e93' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>{'\uD83C\uDF7D\uFE0F'}</div>
              <div style={{ fontSize: '15px' }}>{t('nothing_found')}</div>
            </div>
          ) : (
            products.map((p, i) => (
              <div key={p.id} onClick={() => navigate(`/product/${p.id}`)} style={{
                display: 'flex', gap: '14px', padding: '14px', marginBottom: '10px',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(40px) saturate(180%)',
                WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                border: '0.5px solid rgba(255,255,255,0.07)',
                cursor: 'pointer',
                animation: `fadeInUp 0.3s ease ${i * 0.04}s both`,
                transition: 'transform 0.15s', alignItems: 'center',
                boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
              }}>
                {/* Image */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <img src={p.image_url || ''} alt={p.name} style={{
                    width: '90px', height: '90px', borderRadius: '16px', objectFit: 'cover',
                    background: 'var(--color-bg-secondary)',
                  }} />
                  {p.old_price && (
                    <span style={{
                      position: 'absolute', top: '4px', left: '4px',
                      background: 'rgba(255,107,107,0.15)',
                      color: '#ff6b6b', fontSize: '9px', fontWeight: '700',
                      padding: '3px 7px', borderRadius: '8px',
                      border: '0.5px solid rgba(255,107,107,0.2)',
                    }}>-{Math.round((1 - p.price / p.old_price) * 100)}%</span>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '3px', lineHeight: 1.3, color: '#f2f2f7' }}>
                      {getLocalizedField(p, 'name', language)}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); toggleFav(p.id); }} style={{
                      border: 'none', background: 'transparent', fontSize: '18px', padding: '2px',
                      transition: 'transform 0.2s', cursor: 'pointer',
                    }}>{favoriteIds.has(p.id) ? '\uD83D\uDC9C' : '\uD83E\uDD0D'}</button>
                  </div>
                  {p.restaurant_name && (
                    <div style={{ fontSize: '11px', color: '#a78bfa', marginBottom: '3px', fontWeight: '500' }}>
                      {'\uD83C\uDFEA'} {p.restaurant_name}
                    </div>
                  )}
                  <div style={{
                    fontSize: '12px', color: '#8e8e93', marginBottom: '6px',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{getLocalizedField(p, 'description', language)}</div>
                  <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: '#8e8e93', marginBottom: '8px' }}>
                    {p.weight && <span>{'\u2696\uFE0F'} {formatWeight(p.weight, language)}</span>}
                    {p.calories && <span>{'\uD83D\uDD25'} {p.calories} {t('kcal')}</span>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#c4b5fd' }}>{formatPrice(p.price)}</span>
                      {p.old_price && (
                        <span style={{ fontSize: '12px', color: '#8e8e93', textDecoration: 'line-through', marginLeft: '6px' }}>
                          {formatPrice(p.old_price)}
                        </span>
                      )}
                    </div>
                    {(() => {
                      const cartItem = items.find(i => i.product_id === p.id);
                      if (cartItem && cartItem.quantity > 0) {
                        return (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '4px' }} onClick={e => e.stopPropagation()}>
                            <button onClick={(e) => { e.stopPropagation(); updateQuantity(cartItem.id, cartItem.quantity - 1); }} style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px' }}>-</button>
                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#fff', minWidth: '16px', textAlign: 'center' }}>{cartItem.quantity}</span>
                            <button onClick={(e) => { e.stopPropagation(); updateQuantity(cartItem.id, cartItem.quantity + 1); }} style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '18px' }}>+</button>
                          </div>
                        );
                      }
                      return (
                        <button onClick={(e) => handleAdd(e, p)} style={{
                          padding: '8px 16px', borderRadius: '12px',
                          border: 'none',
                          background: addedIds.has(p.id) ? 'linear-gradient(135deg, #34d399, #6ee7b7)' : 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
                          color: '#fff',
                          fontSize: '12px', fontWeight: '600',
                          boxShadow: addedIds.has(p.id)
                            ? '0 4px 12px rgba(52,211,153,0.2), inset 0 1px 0 rgba(255,255,255,0.12)'
                            : '0 4px 12px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
                          transition: 'all 0.3s',
                          transform: addedIds.has(p.id) ? 'scale(1.05)' : 'scale(1)',
                          cursor: 'pointer',
                        }}>{addedIds.has(p.id) ? t('added_done') : t('add_to_cart')}</button>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      <div style={{ height: 16 }} />
    </div>
  );
}
