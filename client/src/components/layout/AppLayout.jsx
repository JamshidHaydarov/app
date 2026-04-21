import React from 'react';
import { useLocation } from 'react-router-dom';
import BottomNavBar from './BottomNavBar';

export default function AppLayout({ children }) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      {children}
      {!isAdmin && <BottomNavBar />}
    </div>
  );
}
