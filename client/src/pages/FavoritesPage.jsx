import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Spinner from '../components/ui/Spinner';
import { useFavoritesStore } from '../store/useFavoritesStore.js';
import { useCartStore } from '../store/useCartStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useTranslation } from '../i18n/useTranslation.js';

const glass = {
  card: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '0.5px solid rgba(255,255,255,0.07)',
    borderRadius: '18px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  heartBtn: {
    background: 'rgba(15,15,24,0.5)',
    border: '0.5px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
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
};

export default function FavoritesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { favorites, isLoading, fetchFavorites, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore(s => s.addItem);

  useEffect(() => { fetchFavorites(); }, []);

  if (isLoading) return <><Header title={t('favorites')} showBack /><Spinner /></>;

  return (
    <div className="fade-in">
      <Header title={t('favorites')} showBack />
      {favorites.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 16px' }}>
          <div style={{ fontSize: '60px', marginBottom: '16px' }}>💜</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: '#f2f2f7', marginBottom: '8px' }}>{t('favorites_empty')}</div>
          <div style={{ fontSize: '14px', color: '#8e8e93', marginBottom: '28px' }}>{t('favorites_hint')}</div>
          <button onClick={() => navigate('/catalog')} style={{
            padding: '14px 32px',
            ...glass.primaryBtn,
            fontSize: '15px', fontWeight: '600',
          }}>{t('go_to_menu')}</button>
        </div>
      ) : (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '10px', padding: '8px 16px',
        }}>
          {favorites.map((p, i) => (
            <div key={p.id} onClick={() => navigate(`/product/${p.id}`)} style={{
              overflow: 'hidden', cursor: 'pointer',
              ...glass.card,
              animation: `scaleIn 0.3s ease ${i * 0.05}s both`,
            }}>
              {/* Image + heart */}
              <div style={{ position: 'relative' }}>
                <img src={p.image_url} alt={p.name} style={{
                  width: '100%', height: '120px', objectFit: 'cover', display: 'block',
                }} />
                <button onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }} style={{
                  position: 'absolute', top: '8px', right: '8px',
                  width: '32px', height: '32px',
                  ...glass.heartBtn,
                  backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
                  fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                }}>💜</button>
              </div>

              {/* Info */}
              <div style={{ padding: '12px' }}>
                <div style={{
                  fontSize: '13px', fontWeight: '600', color: '#f2f2f7',
                  marginBottom: '6px', lineHeight: 1.3,
                }}>{p.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#c4b5fd' }}>
                    {formatPrice(p.price)}
                  </span>
                  <button onClick={(e) => { e.stopPropagation(); addItem(p); }} style={{
                    width: '30px', height: '30px',
                    ...glass.primaryBtn,
                    borderRadius: '12px',
                    fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
