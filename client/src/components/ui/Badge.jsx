import React from 'react';
import { useTranslation } from '../../i18n/useTranslation.js';

const statusConfig = {
  pending:    { color: '#ffa502', bg: 'rgba(255,165,2,0.12)', labelKey: 'step_pending' },
  confirmed:  { color: '#6c5ce7', bg: 'rgba(108,92,231,0.12)', labelKey: 'step_confirmed' },
  preparing:  { color: '#a855f7', bg: 'rgba(168,85,247,0.12)', labelKey: 'step_preparing' },
  delivering: { color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)', labelKey: 'step_delivering' },
  delivered:  { color: '#00b894', bg: 'rgba(0,184,148,0.12)', labelKey: 'step_delivered' },
  cancelled:  { color: '#ff4757', bg: 'rgba(255,71,87,0.12)', labelKey: 'step_cancelled' },
};

export default function Badge({ status, children }) {
  const { t } = useTranslation();
  const cfg = statusConfig[status] || { color: 'var(--color-hint)', bg: 'rgba(255,255,255,0.06)', labelKey: status };
  return (
    <span style={{
      display: 'inline-block', padding: '5px 12px', borderRadius: '10px',
      fontSize: '12px', fontWeight: '600', background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.color}20`,
    }}>{children || t(cfg.labelKey)}</span>
  );
}
