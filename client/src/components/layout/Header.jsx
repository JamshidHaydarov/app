import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Header({ title, showBack = false, right, transparent = false }) {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 16px',
      background: transparent ? 'transparent' : 'rgba(15,15,24,0.72)',
      backdropFilter: transparent ? 'none' : 'blur(50px) saturate(180%)',
      WebkitBackdropFilter: transparent ? 'none' : 'blur(50px) saturate(180%)',
      borderBottom: transparent ? 'none' : '0.5px solid rgba(255,255,255,0.06)',
      position: 'sticky', top: 0, zIndex: 50,
      boxShadow: transparent ? 'none' : 'inset 0 -0.5px 0 rgba(255,255,255,0.04)',
    }}>
      {showBack && (
        <button onClick={() => navigate(-1)} style={{
          width: '36px', height: '36px', borderRadius: '12px',
          border: '0.5px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
          color: 'var(--color-text)', fontSize: '16px',
          transition: 'all 0.2s',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}>←</button>
      )}
      <span style={{
        fontSize: '17px', fontWeight: '600', flex: 1,
        letterSpacing: '-0.2px',
      }}>{title}</span>
      {right}
    </div>
  );
}
