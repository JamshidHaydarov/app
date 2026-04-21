import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../i18n/useTranslation.js';

const styles = {
  container: {
    padding: '8px 16px',
    position: 'sticky',
    top: 0,
    zIndex: 40,
    background: 'var(--color-bg)',
  },
  input: {
    width: '100%',
    padding: '10px 16px 10px 40px',
    borderRadius: 'var(--radius-full)',
    border: 'none',
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text)',
    fontSize: '15px',
    outline: 'none',
  },
  icon: {
    position: 'absolute',
    left: '28px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '16px',
    color: 'var(--color-hint)',
  },
};

export default function SearchBar({ value, onChange }) {
  const { t } = useTranslation();
  const [local, setLocal] = useState(value || '');

  useEffect(() => {
    const timer = setTimeout(() => onChange(local), 300);
    return () => clearTimeout(timer);
  }, [local]);

  return (
    <div style={{ ...styles.container, position: 'relative' }}>
      <span style={styles.icon}>🔍</span>
      <input
        style={styles.input}
        type="text"
        placeholder={t('search_placeholder')}
        value={local}
        onChange={e => setLocal(e.target.value)}
      />
    </div>
  );
}
