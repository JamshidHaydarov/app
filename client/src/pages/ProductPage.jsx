import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Rating from '../components/ui/Rating';
import Spinner from '../components/ui/Spinner';
import { useCartStore } from '../store/useCartStore.js';
import { useFavoritesStore } from '../store/useFavoritesStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { getProduct } from '../api/catalog.js';
import { getProductReviews } from '../api/reviews.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { useTranslation } from '../i18n/useTranslation.js';
import { getLocalizedField, formatWeight } from '../utils/localize.js';

export default function ProductPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore(s => s.addItem);
  const favoriteIds = useFavoritesStore(s => s.favoriteIds);
  const toggleFavorite = useFavoritesStore(s => s.toggleFavorite);
  const isFavorite = favoriteIds.has(Number(id));
  const language = useLanguageStore(s => s.language);

  useEffect(() => {
    getProduct(id).then(r => setProduct(r.data));
    getProductReviews(id).then(r => setReviews(r.data)).catch(() => {});
  }, [id]);

  if (!product) return <Spinner />;

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
    setQuantity(1);
  };

  return (
    <div className="fade-in" style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      {/* Image hero with overlay */}
      <div style={{ position: 'relative' }}>
        <img src={product.image_url} alt={getLocalizedField(product, 'name', language)} style={{
          width: '100%', height: '300px', objectFit: 'cover', display: 'block',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(transparent 40%, rgba(7,7,13,0.95) 100%)',
        }} />
        <button onClick={() => navigate(-1)} style={{
          position: 'absolute', top: '14px', left: '14px',
          width: 40, height: 40, borderRadius: '14px',
          border: '0.5px solid rgba(255,255,255,0.1)',
          background: 'rgba(15,15,24,0.5)',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
          color: '#fff', fontSize: '20px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>←</button>
        <button onClick={() => toggleFavorite(product.id)} style={{
          position: 'absolute', top: '14px', right: '14px',
          width: 40, height: 40, borderRadius: '14px',
          border: '0.5px solid rgba(255,255,255,0.1)',
          background: 'rgba(15,15,24,0.5)',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
          fontSize: '20px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>{isFavorite ? '💜' : '🤍'}</button>

        {product.old_price && (
          <span style={{
            position: 'absolute', top: '14px', left: '68px',
            background: 'linear-gradient(135deg, #f87171, #fdba74)',
            color: '#fff', fontSize: '12px', fontWeight: '700',
            padding: '6px 14px', borderRadius: '14px',
            boxShadow: '0 4px 16px rgba(248,113,113,0.3)',
          }}>-{Math.round((1 - product.price / product.old_price) * 100)}% SALE</span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '20px 16px', marginTop: '-32px', position: 'relative', zIndex: 1 }}>
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          borderRadius: '24px',
          border: '0.5px solid rgba(255,255,255,0.08)',
          padding: '24px 20px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}>
          <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px', letterSpacing: '-0.5px' }}>
            {getLocalizedField(product, 'name', language)}
          </h1>

          {product.restaurant_name && (
            <div style={{
              fontSize: '13px', color: '#a78bfa', marginBottom: '8px', fontWeight: '500',
            }}>🏪 {product.restaurant_name}</div>
          )}

          {getLocalizedField(product, 'description', language) && (
            <p style={{ fontSize: '14px', color: 'var(--color-hint)', lineHeight: 1.6, marginBottom: '16px' }}>
              {getLocalizedField(product, 'description', language)}
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {product.weight && (
              <span style={{
                padding: '6px 12px', borderRadius: '10px',
                background: 'rgba(167,139,250,0.08)',
                border: '0.5px solid rgba(167,139,250,0.15)',
                color: '#c4b5fd', fontSize: '12px', fontWeight: '600',
              }}>⚖️ {formatWeight(product.weight, language)}</span>
            )}
            {product.calories && (
              <span style={{
                padding: '6px 12px', borderRadius: '10px',
                background: 'rgba(255,107,107,0.08)',
                border: '0.5px solid rgba(255,107,107,0.15)',
                color: '#ff6b6b', fontSize: '12px', fontWeight: '600',
              }}>🔥 {product.calories} {t('kcal')}</span>
            )}
            {product.avg_rating > 0 && (
              <span style={{
                padding: '6px 12px', borderRadius: '10px',
                background: 'rgba(251,191,36,0.08)',
                border: '0.5px solid rgba(251,191,36,0.15)',
                color: '#fbbf24', fontSize: '12px', fontWeight: '600',
              }}>⭐ {product.avg_rating} ({product.review_count})</span>
            )}
          </div>

          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 700, color: '#c4b5fd' }}>
              {formatPrice(product.price)}
            </span>
            {product.old_price && (
              <span style={{ fontSize: '16px', color: 'var(--color-hint)', textDecoration: 'line-through' }}>
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>
        </div>
        {reviews.length > 0 && (
          <div style={{
            marginTop: '16px',
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            borderRadius: '24px',
            border: '0.5px solid rgba(255,255,255,0.08)',
            padding: '20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px' }}>
              {t('reviews')} ({reviews.length})
            </h3>
            {reviews.slice(0, 3).map(r => (
              <div key={r.id} style={{
                padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>{r.first_name}</span>
                  <Rating value={r.rating} size={12} />
                </div>
                {r.text && <p style={{ fontSize: '13px', color: 'var(--color-hint)', lineHeight: 1.5 }}>{r.text}</p>}
              </div>
            ))}
          </div>
        )}
        <div style={{ height: 'calc(var(--product-panel-height) + var(--nav-height) + var(--nav-bottom-offset) + 32px)' }} />
      </div>
      <div style={{
        position: 'fixed',
        bottom: 'calc(var(--nav-height) + var(--nav-bottom-offset) + 12px)',
        left: '16px',
        right: '16px',
        padding: '14px 16px',
        background: 'rgba(15,15,24,0.72)',
        backdropFilter: 'blur(50px) saturate(180%)',
        WebkitBackdropFilter: 'blur(50px) saturate(180%)',
        border: '0.5px solid rgba(255,255,255,0.09)',
        borderRadius: '20px',
        boxShadow: '0 -4px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: '12px', zIndex: 50,
        animation: 'glassSlideUp 0.4s ease',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '14px', padding: '4px',
          border: '0.5px solid rgba(255,255,255,0.06)',
        }}>
          <button onClick={() => quantity > 1 && setQuantity(q => q - 1)} style={{
            width: '36px', height: '36px', borderRadius: '10px', border: 'none',
            background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '18px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}>−</button>
          <span style={{ minWidth: '24px', textAlign: 'center', fontSize: '16px', fontWeight: '700' }}>{quantity}</span>
          <button onClick={() => setQuantity(q => q + 1)} style={{
            width: '36px', height: '36px', borderRadius: '10px', border: 'none',
            background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)', color: '#fff', fontSize: '18px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(139,124,247,0.3)',
          }}>+</button>
        </div>

        {/* Add button */}
        <button onClick={handleAdd} style={{
          flex: 1, padding: '14px', borderRadius: '14px', border: 'none',
          background: added ? 'linear-gradient(135deg, #00b894, #55efc4)' : 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
          color: '#fff', fontSize: '15px', fontWeight: '700',
          boxShadow: added
            ? '0 4px 24px rgba(0,184,148,0.3)'
            : '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
          transition: 'all 0.3s',
        }}>
          {added ? t('added') : `${t('to_cart')} · ${formatPrice(product.price * quantity)}`}
        </button>
      </div>
    </div>
  );
}
