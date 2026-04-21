import React from 'react';
import ProductCard from './ProductCard';
import Spinner from '../ui/Spinner';
import { useTranslation } from '../../i18n/useTranslation.js';

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
    padding: '0 16px 16px',
  },
  empty: {
    textAlign: 'center',
    padding: '40px 16px',
    color: 'var(--color-hint)',
    fontSize: '15px',
  },
};

export default function ProductList({ products, isLoading }) {
  const { t } = useTranslation();
  if (isLoading) return <Spinner />;

  if (!products.length) {
    return <div style={styles.empty}>{t('nothing_found')}</div>;
  }

  return (
    <div style={styles.grid}>
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
