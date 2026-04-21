import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import LocationPicker from '../components/LocationPicker';
import { useCartStore } from '../store/useCartStore.js';
import { useOrderStore } from '../store/useOrderStore.js';
import { useUserStore } from '../store/useUserStore.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useTelegram } from '../hooks/useTelegram.js';
import { useTranslation } from '../i18n/useTranslation.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { getLocalizedField } from '../utils/localize.js';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { showAlert, haptic, user } = useTelegram();
  const { items, getSubtotal, getDeliveryFee, getTotal, getDistinctRestaurantCount, clearCart } = useCartStore();
  const createOrder = useOrderStore(s => s.createOrder);
  const { profile, addresses } = useUserStore();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [manualAddress, setManualAddress] = useState({ street: '', apartment: '', comment: '', latitude: null, longitude: null });
  const [useManual, setUseManual] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [orderComment, setOrderComment] = useState('');
  const [phone, setPhone] = useState('');
  const [forOther, setForOther] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);

  useEffect(() => { if (items.length === 0) navigate('/cart'); }, []);

  useEffect(() => {
    if (profile?.phone) {
      const p = profile.phone.replace(/^\+?998\s?/, '').replace(/\D/g, '');
      if (p) setPhone(p);
    }
  }, [profile]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find(a => a.is_default) || addresses[0];
      setSelectedAddressId(def.id);
    }
    if (addresses.length === 0) setUseManual(true);
  }, [addresses]);

  const getSelectedAddress = () => {
    if (useManual) return manualAddress;
    const addr = addresses.find(a => a.id === selectedAddressId);
    return addr ? { street: addr.street, apartment: addr.apartment, comment: addr.comment, latitude: addr.latitude, longitude: addr.longitude } : manualAddress;
  };

  const getFullPhone = () => '+998' + phone.replace(/\D/g, '');
  const isPhoneValid = () => phone.replace(/\D/g, '').length === 9;

  const handleRequestContact = () => {
    const tgApp = window.Telegram?.WebApp;
    if (tgApp?.requestContact) {
      tgApp.requestContact((ok, evt) => {
        if (ok && evt?.responseUnsafe?.contact?.phone_number) {
          let num = evt.responseUnsafe.contact.phone_number;
          num = num.replace(/^\+?998/, '').replace(/\D/g, '');
          if (num) setPhone(num.slice(0, 9));
        }
      });
    } else {
      showAlert(t('telegram_only'));
    }
  };

  const handleSubmit = async () => {
    const addr = getSelectedAddress();
    if (!addr.street.trim()) { showAlert(t('alert_address')); return; }
    if (!isPhoneValid()) { showAlert(t('alert_phone')); return; }
    if (forOther && !recipientName.trim()) { showAlert(t('alert_recipient_name')); return; }
    if (forOther && !recipientPhone.replace(/\D/g, '')) { showAlert(t('alert_recipient_phone')); return; }

    setSubmitting(true);
    try {
      const order = await createOrder({
        address_street: addr.street, address_apartment: addr.apartment,
        address_comment: addr.comment,
        address_latitude: addr.latitude, address_longitude: addr.longitude,
        payment_method: paymentMethod, comment: orderComment,
        phone: getFullPhone(),
        recipient_name: forOther ? recipientName.trim() : '',
        recipient_phone: forOther ? '+998' + recipientPhone.replace(/\D/g, '') : '',
      });
      haptic('notification', 'success');
      await clearCart();
      navigate(`/orders/${order.id}`);
    } catch { showAlert(t('alert_order_error')); setSubmitting(false); }
  };

  if (items.length === 0) return null;

  const glassCard = {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    borderRadius: '22px',
    border: '0.5px solid rgba(255,255,255,0.08)',
    boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
  };

  const glassInput = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '14px',
    border: '0.5px solid rgba(255,255,255,0.07)',
    background: 'rgba(255,255,255,0.04)',
    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)',
    color: '#f2f2f7',
    fontSize: '15px',
    outline: 'none',
    marginBottom: '10px',
    boxSizing: 'border-box',
  };

  const sectionTitle = {
    fontSize: '15px',
    fontWeight: '600',
    color: '#f2f2f7',
    marginBottom: '12px',
  };

  const displayUser = profile || user || {};

  return (
    <div className="fade-in">
      <Header title={t('checkout_title')} showBack />
      <div style={{
        margin: '8px 16px',
        padding: '16px',
        borderRadius: '22px',
        background: 'rgba(167,139,250,0.06)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        border: '0.5px solid rgba(167,139,250,0.12)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        {/* Avatar */}
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          fontWeight: '700',
          color: '#fff',
          boxShadow: '0 4px 12px rgba(139,124,247,0.25)',
          flexShrink: 0,
        }}>
          {displayUser.first_name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '15px', fontWeight: '600', color: '#f2f2f7' }}>
            {displayUser.first_name} {displayUser.last_name || ''}
          </div>
          <div style={{ fontSize: '12px', color: '#8e8e93' }}>
            {displayUser.username ? `@${displayUser.username}` : 'Telegram'}
          </div>
        </div>
      </div>
      <div style={{ padding: '16px 16px 0' }}>
        <h3 style={sectionTitle}>{t('phone_label')}</h3>

        {/* Phone input container */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '10px',
          borderRadius: '14px',
          border: `0.5px solid ${isPhoneValid() ? 'rgba(255,255,255,0.07)' : phone.length > 0 ? 'rgba(255,107,107,0.3)' : 'rgba(255,255,255,0.07)'}`,
          background: 'rgba(255,255,255,0.04)',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)',
        }}>
          <span style={{
            padding: '14px 0 14px 16px',
            color: '#8e8e93',
            fontSize: '15px',
            fontWeight: '500',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            flexShrink: 0,
          }}>+998</span>
          <input
            placeholder="90 123 45 67"
            value={phone}
            onChange={e => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
              setPhone(digits);
            }}
            inputMode="numeric"
            autoComplete="tel"
            style={{
              flex: 1,
              padding: '14px 16px 14px 6px',
              border: 'none',
              background: 'transparent',
              color: '#f2f2f7',
              fontSize: '15px',
              outline: 'none',
              boxSizing: 'border-box',
              minWidth: 0,
              width: '100%',
            }}
          />
        </div>

        {/* Share contact button */}
        <button onClick={handleRequestContact} style={{
          width: '100%',
          padding: '12px',
          borderRadius: '12px',
          border: '0.5px solid rgba(167,139,250,0.12)',
          background: 'rgba(167,139,250,0.08)',
          color: '#c4b5fd',
          fontSize: '14px',
          fontWeight: '500',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '6px',
          transition: 'all 0.2s',
        }}>
          {t('share_contact')}
        </button>
      </div>
      <div style={{ padding: '0 16px 16px' }}>
        <button onClick={() => setForOther(!forOther)} style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px',
          borderRadius: '22px',
          border: forOther
            ? '0.5px solid rgba(251,191,36,0.2)'
            : '0.5px solid rgba(255,255,255,0.08)',
          background: forOther
            ? 'rgba(251,191,36,0.06)'
            : 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          color: '#f2f2f7',
          fontSize: '14px',
          fontWeight: '500',
          transition: 'all 0.25s',
          boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}>
          <div style={{
            width: '20px',
            height: '20px',
            borderRadius: '6px',
            flexShrink: 0,
            border: forOther ? 'none' : '1.5px solid #8e8e93',
            background: forOther ? '#fbbf24' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
            fontSize: '12px',
            color: '#fff',
            fontWeight: '700',
          }}>{forOther ? '\u2713' : ''}</div>
          {t('order_for_other')}
        </button>

        {forOther && (
          <div style={{ marginTop: '10px', animation: 'fadeInUp 0.3s ease' }}>
            <input
              style={glassInput}
              placeholder={t('recipient_name')}
              value={recipientName}
              onChange={e => setRecipientName(e.target.value)}
            />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '10px',
              borderRadius: '14px',
              border: '0.5px solid rgba(255,255,255,0.07)',
              background: 'rgba(255,255,255,0.04)',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.06)',
            }}>
              <span style={{
                padding: '14px 0 14px 16px',
                color: '#8e8e93',
                fontSize: '15px',
                fontWeight: '500',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                flexShrink: 0,
              }}>+998</span>
              <input
                placeholder="90 123 45 67"
                value={recipientPhone}
                onChange={e => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 9);
                  setRecipientPhone(digits);
                }}
                inputMode="numeric"
                autoComplete="tel"
                style={{
                  flex: 1,
                  padding: '14px 16px 14px 6px',
                  border: 'none',
                  background: 'transparent',
                  color: '#f2f2f7',
                  fontSize: '15px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  minWidth: 0,
                  width: '100%',
                }}
              />
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: '0 16px 16px' }}>
        <h3 style={sectionTitle}>{t('delivery_address')}</h3>

        {addresses.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            {addresses.map(addr => {
              const isActive = !useManual && selectedAddressId === addr.id;
              return (
                <button key={addr.id} onClick={() => { setSelectedAddressId(addr.id); setUseManual(false); }} style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px',
                  borderRadius: '22px',
                  marginBottom: '8px',
                  border: isActive
                    ? '0.5px solid rgba(167,139,250,0.25)'
                    : '0.5px solid rgba(255,255,255,0.08)',
                  background: isActive
                    ? 'rgba(167,139,250,0.06)'
                    : 'rgba(255,255,255,0.04)',
                  backdropFilter: 'blur(40px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
                  color: '#f2f2f7',
                  textAlign: 'left',
                  transition: 'all 0.25s',
                }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    flexShrink: 0,
                    border: isActive ? '4px solid #a78bfa' : '1.5px solid #8e8e93',
                    background: isActive ? '#fff' : 'transparent',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#f2f2f7' }}>{addr.label}</div>
                    <div style={{ fontSize: '12px', color: '#8e8e93', marginTop: '2px' }}>
                      {addr.street}{addr.apartment ? `, ${t('apt_short')} ${addr.apartment}` : ''}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Manual address option */}
            <button onClick={() => setUseManual(!useManual)} style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '14px',
              borderRadius: '22px',
              border: useManual
                ? '0.5px solid rgba(167,139,250,0.25)'
                : '0.5px solid rgba(255,255,255,0.08)',
              background: useManual
                ? 'rgba(167,139,250,0.06)'
                : 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
              color: '#f2f2f7',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.25s',
            }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                flexShrink: 0,
                border: useManual ? '4px solid #a78bfa' : '1.5px solid #8e8e93',
                background: useManual ? '#fff' : 'transparent',
                boxSizing: 'border-box',
                transition: 'all 0.2s',
              }} />
              {t('enter_other_address')}
            </button>
          </div>
        )}

        {useManual && (
          <div style={{ animation: 'fadeInUp 0.3s ease' }}>
            <LocationPicker onSelect={({ lat, lng, address }) => {
              setManualAddress(prev => ({
                ...prev,
                latitude: lat, longitude: lng,
                street: address || prev.street,
              }));
            }} />
            <input style={glassInput} placeholder={t('street_house')} value={manualAddress.street}
              onChange={e => setManualAddress({...manualAddress, street: e.target.value})} />
            <input style={glassInput} placeholder={t('apartment_office')} value={manualAddress.apartment}
              onChange={e => setManualAddress({...manualAddress, apartment: e.target.value})} />
            <textarea style={{...glassInput, minHeight: '56px', resize: 'none'}} placeholder={t('courier_comment')}
              value={manualAddress.comment} onChange={e => setManualAddress({...manualAddress, comment: e.target.value})} />
          </div>
        )}
      </div>
      <div style={{ padding: '0 16px 16px' }}>
        <h3 style={sectionTitle}>{t('payment_method')}</h3>
        {[
          { id: 'cash', label: t('cash_payment') },
          { id: 'card', label: t('card_payment') },
        ].map(opt => {
          const isActive = paymentMethod === opt.id;
          return (
            <button key={opt.id} onClick={() => setPaymentMethod(opt.id)} style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px',
              borderRadius: '22px',
              marginBottom: '8px',
              border: isActive
                ? '0.5px solid rgba(167,139,250,0.25)'
                : '0.5px solid rgba(255,255,255,0.08)',
              background: isActive
                ? 'rgba(167,139,250,0.06)'
                : 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
              color: '#f2f2f7',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.25s',
            }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: isActive ? '4px solid #a78bfa' : '1.5px solid #8e8e93',
                background: isActive ? '#fff' : 'transparent',
                boxSizing: 'border-box',
                transition: 'all 0.2s',
              }} />
              {opt.label}
            </button>
          );
        })}
      </div>
      <div style={{ padding: '0 16px 16px' }}>
        <textarea
          style={{...glassInput, minHeight: '56px', resize: 'none'}}
          placeholder={t('order_comment')}
          value={orderComment}
          onChange={e => setOrderComment(e.target.value)}
        />
      </div>
      <div style={{
        margin: '0 16px 16px',
        padding: '20px',
        ...glassCard,
      }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', color: '#f2f2f7', marginBottom: '14px' }}>
          {t('your_order')}
        </h3>

        {items.map(item => (
          <div key={item.id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '6px',
            fontSize: '13px',
          }}>
            <span style={{ color: '#8e8e93' }}>{getLocalizedField(item, 'name', language)} x{item.quantity}</span>
            <span style={{ color: '#f2f2f7' }}>{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '4px',
          fontSize: '13px',
        }}>
          <span style={{ color: '#8e8e93' }}>{t('delivery')} ({getDistinctRestaurantCount()} {t('rest_short')})</span>
          <span style={{ color: '#f2f2f7' }}>{formatPrice(getDeliveryFee())}</span>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '18px',
          fontWeight: '700',
          paddingTop: '12px',
          borderTop: '0.5px solid rgba(255,255,255,0.08)',
          marginTop: '8px',
        }}>
          <span style={{ color: '#f2f2f7' }}>{t('total')}</span>
          <span style={{ color: '#c4b5fd' }}>{formatPrice(getTotal())}</span>
        </div>
      </div>
      <div style={{ padding: '0 16px 24px' }}>
        <button onClick={handleSubmit} disabled={submitting} style={{
          width: '100%',
          padding: '16px',
          borderRadius: '16px',
          border: 'none',
          background: submitting
            ? 'rgba(255,255,255,0.08)'
            : 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
          color: '#fff',
          fontSize: '16px',
          fontWeight: '700',
          boxShadow: submitting
            ? 'none'
            : '0 4px 20px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.15)',
          transition: 'all 0.3s',
          opacity: submitting ? 0.6 : 1,
          cursor: submitting ? 'default' : 'pointer',
        }}>
          {submitting ? t('processing') : `${t('order_btn')} \u00B7 ${formatPrice(getTotal())}`}
        </button>
      </div>
    </div>
  );
}
