import React from 'react';
import ProductCard from '../catalog/ProductCard';
import { useTranslation } from '../../i18n/useTranslation.js';

const styles = {
  section: {
    padding: '0 16px',
  },
  title: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '12px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
};

export default function PopularSection({ products }) {
  const { t } = useTranslation();
  if (!products.length) return null;

  return (
    <div style={styles.section}>
      <h2 style={styles.title}>{t('popular')}</h2>
      <div style={styles.grid}>
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
