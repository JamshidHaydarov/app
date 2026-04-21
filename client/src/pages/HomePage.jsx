import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCatalogStore } from '../store/useCatalogStore.js';
import { useRestaurantStore } from '../store/useRestaurantStore.js';
import { useTelegram } from '../hooks/useTelegram.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useCartStore } from '../store/useCartStore.js';
import { useLanguageStore } from '../store/useLanguageStore.js';
import { useTranslation } from '../i18n/useTranslation.js';
import Spinner from '../components/ui/Spinner';
import { getLocalizedField } from '../utils/localize.js';

export default function HomePage() {
  const { user } = useTelegram();
  const navigate = useNavigate();
  const { categories, fetchCategories } = useCatalogStore();
  const { restaurants, fetchRestaurants } = useRestaurantStore();
  const addItem = useCartStore(s => s.addItem);
  const location = useLocation();
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);

  const handleAdd = (e, product) => {
    e.stopPropagation();
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const loadData = useCallback(async () => {
    await Promise.all([fetchCategories(), fetchRestaurants()]);
    try {
      const res = await fetch('/api/products?popular=1&limit=6');
      const data = await res.json();
      setPopular(data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [location.key]);

  if (loading) return <Spinner />;

  return (
    <div className="fade-in">
      <div style={{
        padding: '24px 20px 28px', position: 'relative', overflow: 'hidden',
        background: 'rgba(15,15,24,0.72)',
        backdropFilter: 'blur(50px) saturate(180%)',
        WebkitBackdropFilter: 'blur(50px) saturate(180%)',
        borderRadius: '0 0 28px 28px',
        borderBottom: '0.5px solid rgba(255,255,255,0.08)',
      }}>
        {/* Decorative blurs */}
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px', width: '160px', height: '160px',
          borderRadius: '50%', background: 'rgba(167,139,250,0.08)', filter: 'blur(50px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-20px', left: '-20px', width: '110px', height: '110px',
          borderRadius: '50%', background: 'rgba(167,139,250,0.08)', filter: 'blur(40px)',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '14px', color: '#8e8e93', marginBottom: '4px', fontWeight: '500' }}>
            {t('home_delivery')}
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '4px', color: '#f2f2f7' }}>
            {t('home_greeting')}{user?.first_name ? `, ${user.first_name}` : ''}! 👋
          </div>
          <div style={{ fontSize: '15px', color: '#8e8e93', marginBottom: '20px' }}>
            {t('home_subtitle')}
          </div>
          <button onClick={() => navigate('/catalog')} style={{
            width: '100%', padding: '14px 20px', borderRadius: '20px',
            border: '0.5px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)',
            fontSize: '15px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
            transition: 'background 0.2s',
          }}>
            <span style={{ fontSize: '18px' }}>🔍</span>
            {t('home_search')}
          </button>
        </div>
      </div>
      <div style={{ padding: '20px 16px 8px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '14px', letterSpacing: '-0.3px', color: '#f2f2f7' }}>
          {t('categories')}
        </h2>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px',
        }}>
          {categories.map((cat, i) => (
            <button key={cat.id} onClick={() => navigate(`/catalog/${cat.id}`)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
              padding: '14px 4px', borderRadius: '16px',
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              border: '0.5px solid rgba(255,255,255,0.08)',
              animation: `fadeInUp 0.4s ease ${i * 0.04}s both`,
              transition: 'all 0.2s',
              boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.05)',
            }}>
              {cat.image_url ? (
                <img src={cat.image_url} alt={getLocalizedField(cat, 'name', language)} style={{
                  width: '44px', height: '44px', borderRadius: '14px', objectFit: 'cover',
                }} />
              ) : (
                <span style={{ fontSize: '28px' }}>{cat.icon}</span>
              )}
              <span style={{ fontSize: '11px', fontWeight: '500', color: '#f2f2f7', textAlign: 'center' }}>
                {getLocalizedField(cat, 'name', language)}
              </span>
            </button>
          ))}
        </div>
      </div>
      {restaurants.length > 0 && (
        <div style={{ padding: '16px 16px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', letterSpacing: '-0.3px', color: '#f2f2f7' }}>
              {t('restaurants')}
            </h2>
          </div>
          <div style={{
            display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px',
            scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch',
          }}>
            {restaurants.map((r, i) => (
              <div key={r.id} onClick={() => navigate(`/restaurant/${r.id}`)} style={{
                minWidth: '240px', borderRadius: '20px', overflow: 'hidden',
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(40px) saturate(180%)',
                WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                border: '0.5px solid rgba(255,255,255,0.08)',
                animation: `slideInRight 0.4s ease ${i * 0.06}s both`,
                cursor: 'pointer', transition: 'transform 0.2s',
                boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}>
                <div style={{ position: 'relative' }}>
                  {r.image_url ? (
                    <img src={r.image_url} alt={r.name} style={{
                      width: '100%', height: '120px', objectFit: 'cover', display: 'block',
                    }} />
                  ) : (
                    <div style={{
                      width: '100%', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'linear-gradient(135deg, rgba(167,139,250,0.08), rgba(167,139,250,0.08))', fontSize: '48px',
                    }}>🏪</div>
                  )}
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '50px',
                    background: 'linear-gradient(transparent, rgba(0,0,0,0.5))',
                  }} />
                  {r.rating && (
                    <span style={{
                      position: 'absolute', top: '8px', right: '8px',
                      background: 'rgba(15,15,24,0.72)',
                      backdropFilter: 'blur(50px) saturate(180%)',
                      WebkitBackdropFilter: 'blur(50px) saturate(180%)',
                      border: '0.5px solid rgba(255,255,255,0.08)',
                      color: '#fdcb6e', fontSize: '11px', fontWeight: '700',
                      padding: '4px 10px', borderRadius: '10px',
                    }}>⭐ {r.rating}</span>
                  )}
                </div>
                <div style={{ padding: '12px 14px' }}>
                  <div style={{
                    fontSize: '14px', fontWeight: '600', marginBottom: '2px', color: '#f2f2f7',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{r.name}</div>
                  <div style={{ fontSize: '11px', color: '#8e8e93', marginBottom: '4px' }}>
                    {r.cuisine_type}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '11px', color: '#8e8e93' }}>
                    {r.delivery_time && <span>🕐 {r.delivery_time}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {popular.length > 0 && (
        <div style={{ padding: '16px 16px 8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', letterSpacing: '-0.3px', color: '#f2f2f7' }}>
              {'🔥 ' + t('popular')}
            </h2>
            <button onClick={() => navigate('/catalog')} style={{
              border: '0.5px solid rgba(167,139,250,0.2)',
              background: 'rgba(167,139,250,0.12)', color: '#c4b5fd',
              padding: '7px 16px', borderRadius: '16px', fontSize: '12px', fontWeight: '600',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.05)',
            }}>
              {t('view_all')}
            </button>
          </div>

          <div style={{
            display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px',
            scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch',
          }}>
            {popular.map((product, i) => (
              <div key={product.id} onClick={() => navigate(`/product/${product.id}`)} style={{
                minWidth: '200px', borderRadius: '20px', overflow: 'hidden',
                background: 'rgba(255,255,255,0.05)',
                backdropFilter: 'blur(40px) saturate(180%)',
                WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                border: '0.5px solid rgba(255,255,255,0.08)',
                animation: `slideInRight 0.4s ease ${i * 0.06}s both`,
                cursor: 'pointer', transition: 'transform 0.2s',
                boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}>
                <div style={{ position: 'relative' }}>
                  <img src={product.image_url} alt={getLocalizedField(product, 'name', language)} style={{
                    width: '100%', height: '130px', objectFit: 'cover', display: 'block',
                  }} />
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '50px',
                    background: 'linear-gradient(transparent, rgba(0,0,0,0.5))',
                  }} />
                  {product.old_price && (
                    <span style={{
                      position: 'absolute', top: '8px', left: '8px',
                      background: 'linear-gradient(135deg, #ff6b6b, #ff8e8e)',
                      color: '#fff', fontSize: '10px', fontWeight: '700',
                      padding: '4px 10px', borderRadius: '10px',
                      boxShadow: '0 2px 8px rgba(255,107,107,0.25)',
                    }}>SALE</span>
                  )}
                </div>
                <div style={{ padding: '12px 14px' }}>
                  <div style={{
                    fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: '#f2f2f7',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{getLocalizedField(product, 'name', language)}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#c4b5fd' }}>
                      {formatPrice(product.price)}
                    </span>
                    <button onClick={(e) => handleAdd(e, product)} style={{
                      width: '32px', height: '32px', borderRadius: '12px',
                      border: 'none',
                      background: addedId === product.id
                        ? 'linear-gradient(135deg, #34d399, #6ee7b7)'
                        : 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
                      color: '#fff',
                      fontSize: addedId === product.id ? '14px' : '16px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: addedId === product.id
                        ? '0 4px 16px rgba(52,211,153,0.2)'
                        : '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
                      transition: 'all 0.3s',
                      transform: addedId === product.id ? 'scale(1.15)' : 'scale(1)',
                    }}>{addedId === product.id ? '✓' : '+'}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ padding: '16px', marginTop: '4px' }}>
        <div style={{
          padding: '24px', borderRadius: '20px', position: 'relative', overflow: 'hidden',
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          border: '0.5px solid rgba(167,139,250,0.2)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}>
          <div style={{
            position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px',
            borderRadius: '50%', background: 'rgba(167,139,250,0.08)', filter: 'blur(20px)',
          }} />
          <div style={{
            position: 'absolute', bottom: '-30px', left: '-10px', width: '100px', height: '100px',
            borderRadius: '50%', background: 'rgba(167,139,250,0.08)', filter: 'blur(30px)',
          }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#f2f2f7', marginBottom: '6px' }}>
              {t('promo_title')}
            </div>
            <div style={{ fontSize: '14px', color: '#8e8e93', marginBottom: '16px', lineHeight: 1.4 }}>
              {t('promo_subtitle')}
            </div>
            <button onClick={() => navigate('/catalog')} style={{
              padding: '12px 24px', borderRadius: '16px',
              border: '0.5px solid rgba(255,255,255,0.08)',
              background: 'linear-gradient(135deg, #8b7cf7, #a78bfa)',
              color: '#fff', fontSize: '13px',
              fontWeight: '600',
              boxShadow: '0 4px 16px rgba(139,124,247,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
              transition: 'background 0.2s',
            }}>
              {t('order_now')}
            </button>
          </div>
        </div>
      </div>

      <div style={{ height: 16 }} />
    </div>
  );
}
