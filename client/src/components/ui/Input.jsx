import React from 'react';

const styles = {
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 'var(--radius-md)',
    border: '1.5px solid var(--color-bg-secondary)',
    background: 'var(--color-bg)',
    color: 'var(--color-text)',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--color-hint)',
    marginBottom: '6px',
  },
};

export default function Input({ label, type = 'text', value, onChange, placeholder, ...props }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={styles.label}>{label}</label>}
      {type === 'textarea' ? (
        <textarea
          style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
        />
      ) : (
        <input
          type={type}
          style={styles.input}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
        />
      )}
    </div>
  );
}
