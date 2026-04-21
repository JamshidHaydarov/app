import React from 'react';

export default function Spinner({ size = 36 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
      <div style={{
        width: size, height: size,
        border: '3px solid rgba(255,255,255,0.06)',
        borderTop: '3px solid #6c5ce7',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
        boxShadow: '0 0 15px rgba(108,92,231,0.2)',
      }} />
    </div>
  );
}
