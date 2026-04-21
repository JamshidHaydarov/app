import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminStore } from '../store/useAdminStore';
import Spinner from './ui/Spinner';

export default function AdminGuard({ children }) {
  const { isAdmin, adminChecked, checkAdmin } = useAdminStore();

  useEffect(() => {
    if (!adminChecked) {
      checkAdmin();
    }
  }, []);

  if (!adminChecked) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spinner />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
