import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Rating from '../components/ui/Rating';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { createReview } from '../api/reviews.js';
import { useTelegram } from '../hooks/useTelegram.js';
import { useTranslation } from '../i18n/useTranslation.js';

const styles = {
  container: {
    padding: '24px 16px',
    textAlign: 'center',
  },
  glassCard: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '0.5px solid rgba(255,255,255,0.07)',
    borderRadius: '20px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
    padding: '28px 20px',
    margin: '0 auto',
  },
  title: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#f2f2f7',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#8e8e93',
    marginBottom: '24px',
  },
  ratingContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '24px',
  },
};

export default function ReviewPage() {
  const { t } = useTranslation();
  const { productId } = useParams();
  const navigate = useNavigate();
  const { showAlert, haptic } = useTelegram();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      showAlert(t('alert_rate'));
      return;
    }

    setSubmitting(true);
    try {
      await createReview({ product_id: Number(productId), rating, text });
      haptic('notification', 'success');
      showAlert(t('thanks_review'));
      navigate(-1);
    } catch {
      showAlert(t('review_error'));
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      <Header title={t('review')} showBack />

      <div style={styles.container}>
        <div style={styles.glassCard}>
          <div style={styles.title}>{t('rate_dish')}</div>
          <div style={styles.subtitle}>{t('review_subtitle')}</div>

          <div style={styles.ratingContainer}>
            <Rating value={rating} onChange={setRating} size={36} />
          </div>

          <Input
            type="textarea"
            placeholder={t('review_placeholder')}
            value={text}
            onChange={e => setText(e.target.value)}
          />

          <div style={{ marginTop: '16px' }}>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? t('submitting') : t('submit_review')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
