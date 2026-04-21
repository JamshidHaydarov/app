import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useUserStore } from '../store/useUserStore.js';
import { useAdminStore } from '../store/useAdminStore.js';
import { useTelegram } from '../hooks/useTelegram.js';
import { formatDate } from '../utils/formatDate.js';
import LocationPicker from '../components/LocationPicker';
import { useTranslation } from '../i18n/useTranslation.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { updateLanguage } from '../api/user.js';

const glass = {
  card: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '0.5px solid rgba(255,255,255,0.07)',
    borderRadius: '20px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  profileCard: {
    background: 'rgba(167,139,250,0.06)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '0.5px solid rgba(167,139,250,0.1)',
    borderRadius: '22px',
  },
  row: {
    background: 'rgba(255,255,255,0.03)',
    border: '0.5px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
    boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.03)',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '14px',
    border: '0.5px solid rgba(255,255,255,0.07)',
    background: 'rgba(255,255,255,0.04)',
    color: '#f2f2f7',
    fontSize: '15px',
    outline: 'none',
    marginBottom: '10px',
    boxSizing: 'border-box',
  },
  primaryBtn: {
    background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
    borderRadius: '14px',
    border: 'none',
    boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
    color: '#fff',
    fontWeight: '700',
    cursor: 'pointer',
  },
  deleteBtn: {
    background: 'rgba(255,107,107,0.06)',
    border: '0.5px solid rgba(255,107,107,0.1)',
    color: '#ff6b6b',
  },
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user: tgUser, haptic, showAlert, showConfirm } = useTelegram();
  const { profile, addresses, fetchProfile, fetchAddresses, updateProfile, addAddress, deleteAddress, setDefaultAddress } = useUserStore();

  const [phone, setPhone] = useState('+998 ');
  const [editingPhone, setEditingPhone] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Дом', street: '', apartment: '', comment: '', latitude: null, longitude: null });
  const [saving, setSaving] = useState(false);
  const [supportPhone, setSupportPhone] = useState('');
  const { isAdmin, adminChecked, checkAdmin } = useAdminStore();
  const { t, language } = useTranslation();
  const addressLabels = { 'Дом': t('home_label'), 'Работа': t('work_label'), 'Другое': t('other') };

  useEffect(() => {
    fetch('/api/config/public').then(r => r.json()).then(d => setSupportPhone(d.support_phone || '')).catch(() => {});
    if (!adminChecked) checkAdmin();
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchAddresses();
  }, []);

  useEffect(() => {
    if (profile?.phone) {
      const p = profile.phone.replace(/^\+998\s?/, '');
      setPhone('+998 ' + p);
    }
  }, [profile]);

  const handleSavePhone = async () => {
    if (!phone.trim()) return;
    setSaving(true);
    await updateProfile({ phone: phone.trim() });
    haptic('notification', 'success');
    setEditingPhone(false);
    setSaving(false);
  };

  const handleAddAddress = async () => {
    if (!newAddress.street.trim()) { showAlert(t('alert_street')); return; }
    setSaving(true);
    await addAddress({ ...newAddress, is_default: addresses.length === 0 });
    haptic('notification', 'success');
    setShowAddressForm(false);
    setNewAddress({ label: 'Дом', street: '', apartment: '', comment: '', latitude: null, longitude: null });
    setSaving(false);
  };

  const handleDeleteAddress = (id) => {
    showConfirm(t('confirm_delete_addr'), (ok) => {
      if (ok) { deleteAddress(id); haptic('notification', 'warning'); }
    });
  };

  const displayUser = profile || tgUser || {};
  const isRegistered = profile?.is_registered;

  return (
    <div className="fade-in">
      <Header title={t('profile')} showBack />
      <div style={{
        margin: '8px 16px 16px',
        padding: '24px',
        ...glass.profileCard,
        textAlign: 'center',
        animation: 'fadeInUp 0.4s ease',
      }}>
        {/* Avatar */}
        <div style={{
          width: '72px', height: '72px', borderRadius: '50%', margin: '0 auto 14px',
          background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '28px', fontWeight: '700', color: '#fff',
          boxShadow: '0 4px 16px rgba(139,124,247,0.3)',
        }}>
          {displayUser.first_name?.[0]?.toUpperCase() || 'U'}
        </div>

        <div style={{ fontSize: '20px', fontWeight: '700', color: '#f2f2f7', marginBottom: '4px' }}>
          {displayUser.first_name} {displayUser.last_name || ''}
        </div>

        {displayUser.username && (
          <div style={{ fontSize: '14px', color: '#c4b5fd', marginBottom: '8px' }}>
            @{displayUser.username}
          </div>
        )}

        {/* Status badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '7px 16px', borderRadius: '14px', fontSize: '12px', fontWeight: '600',
          background: isRegistered ? 'rgba(52,211,153,0.08)' : 'rgba(251,191,36,0.08)',
          color: isRegistered ? '#34d399' : '#fbbf24',
          border: isRegistered
            ? '0.5px solid rgba(52,211,153,0.15)'
            : '0.5px solid rgba(251,191,36,0.15)',
        }}>
          <span style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: isRegistered ? '#34d399' : '#fbbf24',
          }} />
          {isRegistered ? t('registered') : t('new_user')}
        </div>

        {/* Stats */}
        {profile && (
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '18px',
            paddingTop: '18px', borderTop: '0.5px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#c4b5fd' }}>{profile.order_count || 0}</div>
              <div style={{ fontSize: '11px', color: '#8e8e93' }}>{t('orders_count')}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#c4b5fd' }}>{profile.address_count || 0}</div>
              <div style={{ fontSize: '11px', color: '#8e8e93' }}>{t('addresses_count')}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#c4b5fd' }}>
                {profile.created_at ? formatDate(profile.created_at).split(',')[0] : '—'}
              </div>
              <div style={{ fontSize: '11px', color: '#8e8e93' }}>{t('with_us')}</div>
            </div>
          </div>
        )}
      </div>
      <div style={{
        margin: '0 16px 12px', padding: '14px 16px',
        ...glass.row,
        display: 'flex', alignItems: 'center', gap: '12px',
        animation: 'fadeInUp 0.4s ease 0.05s both',
      }}>
        <span style={{ fontSize: '20px' }}>🆔</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', color: '#8e8e93', marginBottom: '2px' }}>Telegram ID</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#f2f2f7' }}>{displayUser.id || '—'}</div>
        </div>
        <span style={{
          padding: '5px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: '600',
          background: 'rgba(167,139,250,0.08)', color: '#c4b5fd',
          border: '0.5px solid rgba(167,139,250,0.12)',
        }}>Telegram</span>
      </div>
      <div style={{
        margin: '0 16px 12px', padding: '14px 16px',
        ...glass.row,
        animation: 'fadeInUp 0.4s ease 0.1s both',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '20px' }}>📱</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: '#8e8e93', marginBottom: '2px' }}>{t('phone')}</div>
            {editingPhone ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
                <span style={{
                  padding: '10px 8px', borderRadius: '14px 0 0 14px',
                  background: 'rgba(167,139,250,0.08)', color: '#c4b5fd',
                  fontSize: '14px', fontWeight: '700', whiteSpace: 'nowrap',
                  border: '0.5px solid rgba(167,139,250,0.12)', borderRight: 'none',
                }}>+998</span>
                <input
                  style={{ ...glass.input, marginBottom: 0, padding: '10px 12px', fontSize: '14px', borderRadius: '0 14px 14px 0', flex: 1 }}
                  placeholder="90 123 45 67"
                  value={phone.replace(/^\+998\s?/, '')}
                  onChange={e => {
                    const digits = e.target.value.replace(/[^\d\s]/g, '').slice(0, 12);
                    setPhone('+998 ' + digits);
                  }}
                  autoFocus
                  type="tel"
                />
              </div>
            ) : (
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#f2f2f7' }}>
                {profile?.phone || <span style={{ color: '#8e8e93' }}>{t('not_specified')}</span>}
              </div>
            )}
          </div>
          {editingPhone ? (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handleSavePhone} disabled={saving} style={{
                padding: '8px 14px', borderRadius: '14px', border: 'none',
                ...glass.primaryBtn, fontSize: '12px',
              }}>
                {saving ? '...' : '✓'}
              </button>
              <button onClick={() => { setEditingPhone(false); setPhone(profile?.phone || ''); }} style={{
                padding: '8px 14px', borderRadius: '14px',
                border: '0.5px solid rgba(255,255,255,0.07)',
                background: 'transparent', color: '#8e8e93', fontSize: '12px', cursor: 'pointer',
              }}>✕</button>
            </div>
          ) : (
            <button onClick={() => setEditingPhone(true)} style={{
              padding: '8px 14px', borderRadius: '14px',
              border: '0.5px solid rgba(167,139,250,0.12)',
              background: 'rgba(167,139,250,0.08)', color: '#c4b5fd', fontSize: '12px', fontWeight: '600',
              cursor: 'pointer',
            }}>
              {profile?.phone ? t('edit') : t('add')}
            </button>
          )}
        </div>
      </div>
      <div style={{ padding: '16px', animation: 'fadeInUp 0.4s ease 0.15s both' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#f2f2f7' }}>📍 {t('my_addresses')}</h3>
          <button onClick={() => setShowAddressForm(!showAddressForm)} style={{
            padding: '8px 16px', borderRadius: '14px', border: 'none', cursor: 'pointer',
            ...(showAddressForm
              ? { ...glass.deleteBtn, fontWeight: '600', fontSize: '12px' }
              : { ...glass.primaryBtn, fontSize: '12px' }),
          }}>
            {showAddressForm ? t('cancel') : t('add_btn')}
          </button>
        </div>

        {/* Address form */}
        {showAddressForm && (
          <div style={{
            padding: '18px', borderRadius: '20px', marginBottom: '12px',
            ...glass.profileCard,
            animation: 'fadeInUp 0.3s ease',
          }}>
            {/* Label pills */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              {['Дом', 'Работа', 'Другое'].map(l => (
                <button key={l} onClick={() => setNewAddress({...newAddress, label: l})} style={{
                  flex: 1, padding: '9px', borderRadius: '14px', fontSize: '13px', fontWeight: '600',
                  border: newAddress.label === l
                    ? '0.5px solid rgba(167,139,250,0.2)'
                    : '0.5px solid rgba(255,255,255,0.06)',
                  background: newAddress.label === l
                    ? 'rgba(167,139,250,0.08)'
                    : 'rgba(255,255,255,0.03)',
                  color: newAddress.label === l ? '#c4b5fd' : '#8e8e93',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  {l === 'Дом' ? '🏠' : l === 'Работа' ? '🏢' : '📍'} {addressLabels[l]}
                </button>
              ))}
            </div>
            <LocationPicker onSelect={({ lat, lng, address }) => {
              setNewAddress(prev => ({
                ...prev,
                latitude: lat, longitude: lng,
                street: address || prev.street,
              }));
            }} />
            <input style={glass.input} placeholder={t('street_house')} value={newAddress.street}
              onChange={e => setNewAddress({...newAddress, street: e.target.value})} />
            <input style={glass.input} placeholder={t('apartment_office')} value={newAddress.apartment}
              onChange={e => setNewAddress({...newAddress, apartment: e.target.value})} />
            <input style={glass.input} placeholder={t('comment_entrance')} value={newAddress.comment}
              onChange={e => setNewAddress({...newAddress, comment: e.target.value})} />
            <button onClick={handleAddAddress} disabled={saving} style={{
              width: '100%', padding: '14px',
              ...glass.primaryBtn,
              fontSize: '15px', opacity: saving ? 0.6 : 1,
            }}>
              {saving ? t('saving') : t('save_address')}
            </button>
          </div>
        )}

        {/* Address list */}
        {addresses.length === 0 && !showAddressForm ? (
          <div style={{
            padding: '32px 16px', textAlign: 'center', borderRadius: '20px',
            background: 'rgba(255,255,255,0.04)',
            border: '0.5px dashed rgba(255,255,255,0.07)',
          }}>
            <div style={{ fontSize: '36px', marginBottom: '8px' }}>🏠</div>
            <div style={{ fontSize: '14px', color: '#8e8e93' }}>
              {t('add_address_hint')}
            </div>
          </div>
        ) : (
          addresses.map((addr, i) => (
            <div key={addr.id} style={{
              padding: '16px', borderRadius: '18px', marginBottom: '8px',
              background: addr.is_default ? 'rgba(167,139,250,0.06)' : 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              border: addr.is_default
                ? '0.5px solid rgba(167,139,250,0.1)'
                : '0.5px solid rgba(255,255,255,0.07)',
              boxShadow: '0 2px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
              animation: `fadeInUp 0.3s ease ${i * 0.05}s both`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <span style={{ fontSize: '16px' }}>
                  {addr.label === 'Дом' ? '🏠' : addr.label === 'Работа' ? '🏢' : '📍'}
                </span>
                <span style={{ fontSize: '14px', fontWeight: '600', flex: 1, color: '#f2f2f7' }}>{addressLabels[addr.label] || addr.label}</span>
                {addr.is_default ? (
                  <span style={{
                    padding: '4px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: '600',
                    background: 'rgba(167,139,250,0.08)', color: '#c4b5fd',
                    border: '0.5px solid rgba(167,139,250,0.15)',
                  }}>{t('default_addr')}</span>
                ) : (
                  <button onClick={() => { setDefaultAddress(addr.id); haptic('selection'); }} style={{
                    padding: '4px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: '500',
                    background: 'transparent', border: '0.5px solid rgba(255,255,255,0.07)',
                    color: '#8e8e93', cursor: 'pointer',
                  }}>{t('make_default')}</button>
                )}
              </div>
              <div style={{ fontSize: '13px', color: '#8e8e93', marginLeft: '26px' }}>
                {addr.street}{addr.apartment ? `, ${t('apt_short')} ${addr.apartment}` : ''}
                {addr.comment ? ` (${addr.comment})` : ''}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button onClick={() => handleDeleteAddress(addr.id)} style={{
                  padding: '5px 12px', borderRadius: '10px', fontSize: '11px', cursor: 'pointer',
                  ...glass.deleteBtn,
                }}>{t('delete_btn')}</button>
              </div>
            </div>
          ))
        )}
      </div>
      {isAdmin && (
        <div style={{ padding: '0 16px 12px', animation: 'fadeInUp 0.4s ease 0.18s both' }}>
          <button onClick={() => navigate('/admin')} style={{
            width: '100%', padding: '14px 16px', borderRadius: '16px',
            background: 'rgba(167,139,250,0.08)',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            border: '0.5px solid rgba(167,139,250,0.12)',
            color: '#c4b5fd', fontSize: '15px', fontWeight: '700', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          }}>
            <span style={{ fontSize: '20px' }}>⚙️</span>
            {t('admin_panel')}
          </button>
        </div>
      )}
      <div style={{ padding: '0 16px 12px', animation: 'fadeInUp 0.4s ease 0.2s both' }}>
        <button onClick={() => window.open('https://t.me/news_delivery_nurafshonbot?start=1', '_blank')} style={{
          width: '100%', padding: '16px 18px', borderRadius: '16px',
          background: 'rgba(251,191,36,0.06)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          border: '0.5px solid rgba(251,191,36,0.12)',
          color: '#f2f2f7', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '14px',
          transition: 'all 0.2s',
        }}>
          <span style={{
            width: '42px', height: '42px', borderRadius: '14px', flexShrink: 0,
            background: 'rgba(251,191,36,0.08)',
            border: '0.5px solid rgba(251,191,36,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
          }}>📢</span>
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#f2f2f7', marginBottom: '2px' }}>{t('news_and_deals')}</div>
            <div style={{ fontSize: '12px', color: '#8e8e93' }}>{t('subscribe_for_deals')}</div>
          </div>
          <span style={{ color: '#fbbf24', fontSize: '18px' }}>›</span>
        </button>
      </div>
      <div style={{ padding: '0 16px 16px', animation: 'fadeInUp 0.4s ease 0.22s both' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#f2f2f7', marginBottom: '12px' }}>{t('language')}</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { code: 'ru', flag: 'RU', label: 'Русский' },
            { code: 'uz', flag: 'UZ', label: 'O\'zbek' },
            { code: 'en', flag: 'EN', label: 'English' },
          ].map(lng => (
            <button key={lng.code} onClick={() => {
              useLanguageStore.getState().setLanguage(lng.code);
              updateLanguage(lng.code).catch(() => {});
            }} style={{
              flex: 1, padding: '10px 8px',
              ...glass.row,
              background: language === lng.code ? 'rgba(167,139,250,0.15)' : glass.row.background,
              border: language === lng.code ? '1px solid rgba(167,139,250,0.3)' : glass.row.border,
              borderRadius: '14px', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
              transition: 'all 0.2s',
            }}>
              <span style={{ fontSize: '22px' }}>{lng.flag}</span>
              <span style={{ fontSize: '12px', color: language === lng.code ? '#c4b5fd' : '#8e8e93', fontWeight: language === lng.code ? '600' : '400' }}>{lng.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ padding: '0 16px 24px', animation: 'fadeInUp 0.4s ease 0.25s both' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#f2f2f7', marginBottom: '12px' }}>{t('quick_actions')}</h3>
        {[
          { icon: '📦', label: t('my_orders'), count: profile?.order_count, path: '/orders' },
          { icon: '💜', label: t('favorites'), path: '/favorites' },
          { icon: '🛒', label: t('cart'), path: '/cart' },
          ...(supportPhone ? [{ icon: '📞', label: t('support'), subtitle: supportPhone, href: `tel:${supportPhone}` }] : []),
        ].map((item, i) => (
          <button key={i} onClick={() => item.href ? window.open(item.href) : navigate(item.path)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px 16px', marginBottom: '8px',
            ...glass.row,
            color: '#f2f2f7', fontSize: '14px', fontWeight: '500',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>
            <span style={{ fontSize: '20px' }}>{item.icon}</span>
            <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
            {item.count !== undefined && (
              <span style={{ fontSize: '13px', color: '#c4b5fd', fontWeight: '600' }}>{item.count}</span>
            )}
            {item.subtitle && (
              <span style={{ fontSize: '12px', color: '#c4b5fd', fontWeight: '600' }}>{item.subtitle}</span>
            )}
            <span style={{ color: '#8e8e93', fontSize: '16px' }}>›</span>
          </button>
        ))}
      </div>
      <div 
        onClick={() => {
          const tg = window.Telegram?.WebApp;
          if (tg && tg.openLink) {
            tg.openLink('https://openapp.uz');
          } else {
            window.open('https://openapp.uz', '_blank');
          }
        }}
        style={{ 
          margin: '0 16px 32px',
          padding: '16px 20px',
          borderRadius: '18px',
          background: 'linear-gradient(135deg, rgba(139, 124, 247, 0.15), rgba(167, 139, 250, 0.05))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(167, 139, 250, 0.25)',
          boxShadow: '0 8px 32px rgba(139, 124, 247, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          textAlign: 'center',
          animation: 'fadeInUp 0.4s ease 0.3s both',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '20px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}>💻</span>
        <span style={{
          background: 'linear-gradient(90deg, #fff, #c4b5fd)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: '15px',
          fontWeight: '700',
          letterSpacing: '0.4px',
        }}>
          {
            language === 'uz' ? 'OpenApp kompaniyasi tomonidan ishlab chiqilgan' : 
            language === 'en' ? 'Developed by OpenApp company' : 
            'Разработано компанией OpenApp'
          }
        </span>
      </div>
    </div>
  );
}
