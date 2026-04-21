import React from 'react';

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-full)',
    padding: '4px',
  },
  btn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: 'none',
    background: 'var(--color-btn)',
    color: 'var(--color-btn-text)',
    fontSize: '18px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
  },
  value: {
    minWidth: '24px',
    textAlign: 'center',
    fontSize: '16px',
    fontWeight: '600',
  },
};

export default function QuantitySelector({ value, onChange, min = 0 }) {
  return (
    <div style={styles.container}>
      <button
        style={{ ...styles.btn, opacity: value <= min ? 0.4 : 1 }}
        onClick={() => value > min && onChange(value - 1)}
      >
        −
      </button>
      <span style={styles.value}>{value}</span>
      <button style={styles.btn} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
