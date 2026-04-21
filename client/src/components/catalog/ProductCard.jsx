import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore.js';
import { useFavoritesStore } from '../../store/useFavoritesStore.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { useLanguageStore } from '../../store/useLanguageStore.js';
import { getLocalizedField, formatWeight } from '../../utils/localize.js';

const styles = {
  card: {
    background: 'var(--color-section)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    border: '1px solid var(--color-bg-secondary)',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  image: {
    width: '100%',
    height: '130px',
    objectFit: 'cover',
    background: 'var(--color-bg-secondary)',
    display: 'block',
    fontSize: '40px',
    lineHeight: '130px',
    textAlign: 'center',
  },
  body: {
    padding: '10px',
  },
  name: {
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '4px',
    lineHeight: 1.3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  weight: {
    fontSize: '12px',
    color: 'var(--color-hint)',
    marginBottom: '6px',
  },
  bottom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--color-text)',
  },
  oldPrice: {
    fontSize: '12px',
    color: 'var(--color-hint)',
    textDecoration: 'line-through',
    marginLeft: '6px',
  },
  addBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: 'none',
    background: 'var(--color-btn)',
    color: 'var(--color-btn-text)',
    fontSize: '18px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  favBtn: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(0,0,0,0.3)',
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);
  const isFavorite = useFavoritesStore(s => s.isFavorite)(product.id);
  const toggleFavorite = useFavoritesStore(s => s.toggleFavorite);
  const language = useLanguageStore(s => s.language);
  
  const displayName = getLocalizedField(product, 'name', language);

  const handleAdd = (e) => {
    e.stopPropagation();
    addItem(product);
  };

  const handleFav = (e) => {
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  return (
    <div style={styles.card} onClick={() => navigate(`/product/${product.id}`)}>
      <div style={{ position: 'relative' }}>
        {product.image_url ? (
          <img src={product.image_url} alt={displayName} style={styles.image} />
        ) : (
          <div style={styles.image}>🍽️</div>
        )}
        <button style={styles.favBtn} onClick={handleFav}>
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>
      <div style={styles.body}>
        <div style={styles.name}>{displayName}</div>
        {product.weight && <div style={styles.weight}>{formatWeight(product.weight, language)}</div>}
        <div style={styles.bottom}>
          <div>
            <span style={styles.price}>{formatPrice(product.price)}</span>
            {product.old_price && (
              <span style={styles.oldPrice}>{formatPrice(product.old_price)}</span>
            )}
          </div>
          <button style={styles.addBtn} onClick={handleAdd}>+</button>
        </div>
      </div>
    </div>
  );
}
