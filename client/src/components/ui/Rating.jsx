import React from 'react';

export default function Rating({ value, max = 5, onChange, size = 20 }) {
  const stars = [];
  for (let i = 1; i <= max; i++) {
    stars.push(
      <span
        key={i}
        onClick={() => onChange?.(i)}
        style={{
          cursor: onChange ? 'pointer' : 'default',
          fontSize: size,
          color: i <= value ? '#ffc107' : '#e0e0e0',
          transition: 'color 0.15s',
        }}
      >
        ★
      </span>
    );
  }

  return <div style={{ display: 'flex', gap: '2px' }}>{stars}</div>;
}
