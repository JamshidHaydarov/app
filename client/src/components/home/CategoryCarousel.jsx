import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguageStore } from '../../store/useLanguageStore.js';
import { getLocalizedField } from '../../utils/localize.js';

const styles = {
  container: {
    display: 'flex',
    gap: '12px',
    overflowX: 'auto',
    padding: '0 16px 12px',
    scrollbarWidth: 'none',
    WebkitOverflowScrolling: 'touch',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    minWidth: '72px',
    padding: '12px 8px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--color-section)',
    border: '1px solid var(--color-bg-secondary)',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  icon: {
    fontSize: '28px',
  },
  name: {
    fontSize: '11px',
    fontWeight: '500',
    textAlign: 'center',
    color: 'var(--color-text)',
    whiteSpace: 'nowrap',
  },
};

export default function CategoryCarousel({ categories }) {
  const navigate = useNavigate();
  const language = useLanguageStore(s => s.language);

  return (
    <div style={styles.container}>
      {categories.map(cat => (
        <div
          key={cat.id}
          style={styles.card}
          onClick={() => navigate(`/catalog/${cat.id}`)}
        >
          <span style={styles.icon}>{cat.icon}</span>
          <span style={styles.name}>{getLocalizedField(cat, 'name', language)}</span>
        </div>
      ))}
    </div>
  );
}
