import React from 'react';
import { useTranslation } from '../../i18n/useTranslation.js';
import { useLanguageStore } from '../../store/useLanguageStore.js';
import { getLocalizedField } from '../../utils/localize.js';

const styles = {
  container: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    padding: '0 16px 12px',
    scrollbarWidth: 'none',
  },
  pill: {
    padding: '8px 16px',
    borderRadius: 'var(--radius-full)',
    border: 'none',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
  },
  active: {
    background: 'var(--color-btn)',
    color: 'var(--color-btn-text)',
  },
  inactive: {
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text)',
  },
};

export default function CategoryFilter({ categories, selected, onSelect }) {
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);
  return (
    <div style={styles.container}>
      <button
        style={{ ...styles.pill, ...(selected === null ? styles.active : styles.inactive) }}
        onClick={() => onSelect(null)}
      >
        {t('all')}
      </button>
      {categories.map(cat => (
        <button
          key={cat.id}
          style={{ ...styles.pill, ...(selected === cat.id ? styles.active : styles.inactive) }}
          onClick={() => onSelect(cat.id)}
        >
          {cat.icon} {getLocalizedField(cat, 'name', language)}
        </button>
      ))}
    </div>
  );
}
