import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from '../i18n/useTranslation.js';

// Fix default marker icon (Leaflet + bundler issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const TASHKENT_CENTER = [41.2995, 69.2401];

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LocationPicker({ onSelect, initialPosition }) {
  const [position, setPosition] = useState(initialPosition || null);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const mapRef = useRef(null);
  const { t } = useTranslation();

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ru`
      );
      const data = await res.json();
      return data.display_name || '';
    } catch {
      return '';
    }
  };

  const handleLocationSelect = async ({ lat, lng }) => {
    setPosition({ lat, lng });
    const address = await reverseGeocode(lat, lng);
    onSelect?.({ lat, lng, address });
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert(t('geolocation_unsupported'));
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setPosition({ lat, lng });
        setShowMap(true);
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 16);
        }
        const address = await reverseGeocode(lat, lng);
        onSelect?.({ lat, lng, address });
        setLoading(false);
      },
      () => {
        alert(t('geolocation_failed'));
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const btnStyle = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer',
    transition: 'all 0.2s',
  };

  return (
    <div style={{ marginBottom: '12px' }}>
      {/* Buttons row */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <button
          type="button"
          onClick={handleGeolocation}
          disabled={loading}
          style={{
            ...btnStyle, flex: 1,
            background: 'rgba(0,184,148,0.12)', color: '#00b894',
            border: '1px solid rgba(0,184,148,0.25)',
            opacity: loading ? 0.6 : 1,
          }}
        >
          <span style={{ fontSize: '16px' }}>{loading ? '⏳' : '📍'}</span>
          {loading ? t('detecting') : t('my_location')}
        </button>
        <button
          type="button"
          onClick={() => setShowMap(!showMap)}
          style={{
            ...btnStyle, flex: 1,
            background: showMap ? 'rgba(255,71,87,0.12)' : 'rgba(108,92,231,0.12)',
            color: showMap ? '#ff4757' : '#a78bfa',
            border: showMap
              ? '1px solid rgba(255,71,87,0.25)'
              : '1px solid rgba(108,92,231,0.25)',
          }}
        >
          <span style={{ fontSize: '16px' }}>{showMap ? '✕' : '🗺️'}</span>
          {showMap ? t('hide_map') : t('pick_on_map')}
        </button>
      </div>

      {/* Map */}
      {showMap && (
        <div style={{
          borderRadius: '14px', overflow: 'hidden', height: '220px',
          border: '1px solid rgba(255,255,255,0.1)',
          animation: 'fadeInUp 0.3s ease',
        }}>
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <MapContainer
            center={position ? [position.lat, position.lng] : TASHKENT_CENTER}
            zoom={position ? 16 : 12}
            style={{ height: '100%', width: '100%' }}
            ref={mapRef}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap'
            />
            <MapClickHandler onLocationSelect={handleLocationSelect} />
            {position && <Marker position={[position.lat, position.lng]} />}
          </MapContainer>
        </div>
      )}

      {/* Selected location info */}
      {position && (
        <div style={{
          marginTop: '8px', padding: '8px 12px', borderRadius: '10px',
          background: 'rgba(0,184,148,0.08)', border: '1px solid rgba(0,184,148,0.15)',
          fontSize: '12px', color: '#00b894', display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <span>✓</span> {t('location_selected')}
        </div>
      )}
    </div>
  );
}
