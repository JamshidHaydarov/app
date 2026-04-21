import React from 'react';

const styles = {
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px 24px',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.1s',
    width: '100%',
  },
  primary: {
    background: 'var(--color-btn)',
    color: 'var(--color-btn-text)',
  },
  secondary: {
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text)',
  },
  danger: {
    background: 'var(--color-danger)',
    color: '#fff',
  },
  small: {
    padding: '8px 16px',
    fontSize: '13px',
  },
};

export default function Button({ children, variant = 'primary', size, onClick, disabled, style: customStyle }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.button,
        ...styles[variant],
        ...(size === 'small' ? styles.small : {}),
        ...(disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}),
        ...customStyle,
      }}
    >
      {children}
    </button>
  );
}
