import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRestaurantStore } from '../store/useRestaurantStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { useFavoritesStore } from '../store/useFavoritesStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import Header from '../components/layout/Header';
import Spinner from '../components/ui/Spinner';
import { useTranslation } from '../i18n/useTranslation.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { getLocalizedField, formatWeight } from '../utils/localize.js';

export default function RestaurantPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    selectedRestaurant, restaurantCategories, restaurantProducts, isLoading,
    fetchRestaurant, fetchRestaurantCategories, fetchRestaurantProducts,
  } = useRestaurantStore();
  const cartStore = useCartStore();
  const addItem = cartStore.addItem;
  const updateQuantity = cartStore.updateQuantity;
  const items = cartStore.items;
  const favoriteIds = useFavoritesStore(s => s.favoriteIds);
  const toggleFav = useFavoritesStore(s => s.toggleFavorite);
  const [selectedCat, setSelectedCat] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const language = useLanguageStore(s => s.language);

  const handleAdd = (e, product) => {
    e.stopPropagation();
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  useEffect(() => {
    fetchRestaurant(id);
    fetchRestaurantCategories(id);
    fetchRestaurantProducts(id);
  }, [id]);

  useEffect(() => {
    fetchRestaurantProducts(id, selectedCat ? { category_id: selectedCat } : {});
  }, [selectedCat]);

  if (isLoading && !selectedRestaurant) return <Spinner />;
  if (!selectedRestaurant) return <div style={{ textAlign: 'center', padding: '40px', color: '#8e8e93' }}>{t('restaurant_not_found')}</div>;

  const r = selectedRestaurant;

  return (
    <div className="fade-in" style={{ background: '#07070d', minHeight: '100vh' }}>
      <Header title={getLocalizedField(r, 'name', language)} showBack />

      {/* Restaurant header */}
      <div style={{ position: 'relative' }}>
        {r.image_url && (
          <>
            <img src={r.image_url} alt={getLocalizedField(r, 'name', language)} style={{
              width: '100%', height: '200px', objectFit: 'cover', display: 'block',
            }} />
            {r.rating && (
              <div style={{
                position: 'absolute', top: '12px', right: '12px',
                background: 'rgba(15,15,24,0.5)',
                backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
                border: '0.5px solid rgba(255,255,255,0.08)',
                borderRadius: '12px', padding: '6px 12px',
                display: 'flex', alignItems: 'center', gap: '4px',
                fontSize: '13px', fontWeight: '700', color: '#fbbf24',
              }}>
                <span>⭐</span> {r.rating}
              </div>
            )}
          </>
        )}
        <div style={{
          position: r.image_url ? 'absolute' : 'relative',
          bottom: 0, left: 0, right: 0,
          background: r.image_url ? 'linear-gradient(transparent, rgba(7,7,13,0.7))' : 'transparent',
          padding: '24px 16px 16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {r.logo_url && (
              <img src={r.logo_url} alt="" style={{
                width: '48px', height: '48px', borderRadius: '16px', objectFit: 'cover',
                border: '0.5px solid rgba(255,255,255,0.07)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
              }} />
            )}
            <div>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#f2f2f7', letterSpacing: '-0.3px' }}>{getLocalizedField(r, 'name', language)}</div>
              <div style={{ fontSize: '13px', color: '#8e8e93', marginTop: '2px' }}>{r.cuisine_type}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Info pills */}
      <div style={{
        display: 'flex', gap: '8px', padding: '14px 16px', overflowX: 'auto',
        scrollbarWidth: 'none',
      }}>
        {r.rating && (
          <div style={{
            padding: '8px 14px', borderRadius: '100px',
            background: 'rgba(251,191,36,0.08)',
            border: '0.5px solid rgba(251,191,36,0.15)',
            color: '#fbbf24', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap',
          }}>⭐ {r.rating}</div>
        )}
        {r.delivery_time && (
          <div style={{
            padding: '8px 14px', borderRadius: '100px',
            background: 'rgba(167,139,250,0.08)',
            border: '0.5px solid rgba(167,139,250,0.15)',
            color: '#c4b5fd', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap',
          }}>🕐 {r.delivery_time}</div>
        )}
        {r.min_order > 0 && (
          <div style={{
            padding: '8px 14px', borderRadius: '100px',
            background: 'rgba(52,211,153,0.08)',
            border: '0.5px solid rgba(52,211,153,0.15)',
            color: '#34d399', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap',
          }}>Min {formatPrice(r.min_order)}</div>
        )}
      </div>

      {getLocalizedField(r, 'description', language) && (
        <div style={{ padding: '0 16px 12px', fontSize: '13px', color: '#8e8e93', lineHeight: 1.5 }}>
          {getLocalizedField(r, 'description', language)}
        </div>
      )}

      {/* Category pills */}
      <div style={{
        display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px 16px 14px',
        scrollbarWidth: 'none',
      }}>
        <button onClick={() => setSelectedCat(null)} style={{
          padding: '9px 20px', borderRadius: '100px', whiteSpace: 'nowrap',
          fontSize: '13px', fontWeight: '600', transition: 'all 0.25s',
          ...(selectedCat === null
            ? {
                background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
                color: '#fff',
                boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
                border: 'none',
              }
            : {
                background: 'rgba(255,255,255,0.04)',
                color: '#8e8e93',
                border: '0.5px solid rgba(255,255,255,0.06)',
              }),
        }}>{t('all')}</button>
        {restaurantCategories.map(cat => (
          <button key={cat.id} onClick={() => setSelectedCat(cat.id)} style={{
            padding: '9px 20px', borderRadius: '100px', whiteSpace: 'nowrap',
            fontSize: '13px', fontWeight: '600', transition: 'all 0.25s',
            ...(selectedCat === cat.id
              ? {
                  background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
                  color: '#fff',
                  boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
                  border: 'none',
                }
              : {
                  background: 'rgba(255,255,255,0.04)',
                  color: '#8e8e93',
                  border: '0.5px solid rgba(255,255,255,0.06)',
                }),
          }}>{cat.icon} {getLocalizedField(cat, 'name', language)}</button>
        ))}
      </div>
      {isLoading ? <Spinner /> : (
        <div style={{ padding: '0 16px' }}>
          {restaurantProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#8e8e93' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🍽️</div>
              <div style={{ fontSize: '15px' }}>{t('no_dishes')}</div>
            </div>
          ) : (
            restaurantProducts.map((p, i) => (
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
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <img src={p.image_url || ''} alt={getLocalizedField(p, 'name', language)} style={{
                    width: '90px', height: '90px', borderRadius: '16px', objectFit: 'cover',
                    background: 'rgba(255,255,255,0.04)',
                  }} />
                  {p.old_price && (
                    <span style={{
                      position: 'absolute', top: '4px', left: '4px',
                      background: 'linear-gradient(135deg, #f87171, #fdba74)',
                      color: '#fff', fontSize: '9px', fontWeight: '700',
                      padding: '3px 7px', borderRadius: '8px',
                      boxShadow: '0 2px 6px rgba(248,113,113,0.3)',
                    }}>-{Math.round((1 - p.price / p.old_price) * 100)}%</span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '3px', lineHeight: 1.3, color: '#f2f2f7' }}>
                      {getLocalizedField(p, 'name', language)}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); toggleFav(p.id); }} style={{
                      border: 'none', background: 'transparent', fontSize: '18px', padding: '2px',
                    }}>{favoriteIds.has(p.id) ? '💜' : '🤍'}</button>
                  </div>
                  <div style={{
                    fontSize: '12px', color: '#8e8e93', marginBottom: '6px',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{getLocalizedField(p, 'description', language)}</div>
                  <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: '#8e8e93', marginBottom: '8px' }}>
                    {p.weight && <span>⚖️ {formatWeight(p.weight, language)}</span>}
                    {p.calories && <span>🔥 {p.calories} {t('kcal')}</span>}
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
                        <button onClick={(e) => handleAdd(e, { ...p, restaurant_id: r.id, restaurant_name: r.name, restaurant_name_uz: r.name_uz, restaurant_name_en: r.name_en })} style={{
                          padding: '8px 16px', borderRadius: '12px',
                          border: 'none',
                          background: addedId === p.id
                            ? 'linear-gradient(135deg, #34d399, #6ee7b7)'
                            : 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
                          color: '#fff',
                          fontSize: '12px', fontWeight: '600',
                          boxShadow: addedId === p.id
                            ? '0 4px 16px rgba(52,211,153,0.3)'
                            : '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
                          transition: 'all 0.3s',
                          transform: addedId === p.id ? 'scale(1.05)' : 'scale(1)',
                        }}>{addedId === p.id ? t('added_done') : t('add_to_cart')}</button>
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
