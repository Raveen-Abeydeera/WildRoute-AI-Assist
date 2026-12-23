import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const driverMarkerIcon = new L.DivIcon({
  className: 'driver-hud-marker',
  html: '<div style="width:40px;height:40px;border-radius:9999px;background:#1C6758;color:#FFFFFF;display:flex;align-items:center;justify-content:center;border:3px solid #FFFFFF;box-shadow:0 8px 20px rgba(28,103,88,0.45);"><span class="material-symbols-outlined" style="font-size:20px;font-variation-settings:\'FILL\' 1;">navigation</span></div>',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const sightingIcon = new L.DivIcon({
  className: 'sighting-marker',
  html: '<div style="width:34px;height:34px;border-radius:9999px;background:#FFDAD6;color:#93000A;border:2px solid #FFFFFF;box-shadow:0 0 18px rgba(186,26,26,0.55);display:flex;align-items:center;justify-content:center;"><span class="material-symbols-outlined" style="font-size:18px;font-variation-settings:\'FILL\' 1;">pets</span></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function RecenterMap({ lat, lng, trigger }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom());
    }
  }, [lat, lng, trigger, map]);
  return null;
}

const STATIC_ZONES = [
  { id: 'z1', name: 'Buttala–Kataragama Rd (B35)', lat: 6.55, lng: 81.3, radius: 10000 },
  { id: 'z2', name: 'Habarana–Minneriya Corridor', lat: 8.036, lng: 80.835, radius: 8000 },
  { id: 'z3', name: 'Yala National Park Vicinity', lat: 6.375, lng: 81.52, radius: 12000 },
  { id: 'z4', name: 'Trincomalee Rd (Habarana)', lat: 8.15, lng: 80.95, radius: 6000 },
  { id: 'z5', name: 'Udawalawe Rd (B427)', lat: 6.467, lng: 80.95, radius: 9000 },
  { id: 'z6', name: 'Ampara HEC Hotspot', lat: 7.28, lng: 81.67, radius: 10000 },
];

export default function DriveMode() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { t } = useLanguage();

  const [userLocation, setUserLocation] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [gpsError, setGpsError] = useState(() =>
    'geolocation' in navigator ? null : 'Geolocation is not supported'
  );
  const [recenterTick, setRecenterTick] = useState(0);

  const [dangerAlerts, setDangerAlerts] = useState([]);
  const [sightings, setSightings] = useState([]);
  const [isMuted, setIsMuted] = useState(false);
  const [previewAlert, setPreviewAlert] = useState(false);

  const watchId = useRef(null);
  const alarmAudio = useRef(null);
  const wakeLock = useRef(null);
  const isMutedRef = useRef(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (isMuted && alarmAudio.current && !alarmAudio.current.paused) {
      alarmAudio.current.pause();
    }
  }, [isMuted]);

  useEffect(() => {
    alarmAudio.current = new Audio('/alarm.mp3');
    alarmAudio.current.loop = true;

    const requestWakeLock = async () => {
      if ('wakeLock' in navigator) {
        try {
          wakeLock.current = await navigator.wakeLock.request('screen');
        } catch (err) {
          console.error('Wake Lock failed:', err);
        }
      }
    };
    requestWakeLock();

    return () => {
      if (alarmAudio.current) {
        alarmAudio.current.pause();
        alarmAudio.current.currentTime = 0;
      }
      if (wakeLock.current) {
        wakeLock.current.release();
      }
    };
  }, []);

  useEffect(() => {
    const fetchSightings = async () => {
      try {
        const response = await fetch(`${API_URL}/api/sightings`);
        const data = await response.json();
        if (response.ok && Array.isArray(data)) {
          setSightings(data);
        }
      } catch (error) {
        console.error('Failed to fetch sightings for Drive Mode:', error);
      }
    };
    fetchSightings();
  }, [API_URL]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const handlePositionChange = async (position) => {
      const { latitude, longitude, speed: gpsSpeed } = position.coords;

      setUserLocation({ lat: latitude, lng: longitude });
      setSpeed(gpsSpeed ? Math.round(gpsSpeed * 3.6) : 0);
      setGpsError(null);

      try {
        const res = await axios.get(
          `${API_URL}/api/sightings/nearby?lng=${longitude}&lat=${latitude}`
        );
        const dynamicAlerts = Array.isArray(res.data) ? res.data : [];

        const userLatLng = L.latLng(latitude, longitude);
        const triggeredStaticZones = STATIC_ZONES.filter(
          (zone) => userLatLng.distanceTo(L.latLng(zone.lat, zone.lng)) <= zone.radius
        );

        const totalThreats = [...dynamicAlerts, ...triggeredStaticZones];

        if (totalThreats.length > 0) {
          setDangerAlerts(totalThreats);

          if (!isMutedRef.current && alarmAudio.current && alarmAudio.current.paused) {
            alarmAudio.current.play().catch((e) => console.log('Audio blocked:', e));
          }

          if ('Notification' in window && Notification.permission === 'granted') {
            const warningMessage =
              dynamicAlerts.length > 0
                ? 'WARNING: You are within 2km of a LIVE elephant sighting!'
                : 'CAUTION: You have entered a high-risk historical elephant corridor.';

            new Notification('CRITICAL ALERT: WildRoute', {
              body: warningMessage,
              icon: '/pwa-192x192.png',
              vibrate: [200, 100, 200, 100, 200],
            });
          }
        } else {
          setDangerAlerts([]);
          if (alarmAudio.current && !alarmAudio.current.paused) {
            alarmAudio.current.pause();
            alarmAudio.current.currentTime = 0;
          }
        }
      } catch (error) {
        console.error('Failed to calculate nearby risks', error);
      }
    };

    const handleError = (err) => {
      console.error('GPS Error:', err);
      if (err.code === 1) setGpsError('GPS permission denied.');
      else if (err.code === 2) setGpsError('GPS signal unavailable.');
      else if (err.code === 3) setGpsError('GPS lock timed out.');
    };

    if ('geolocation' in navigator) {
      watchId.current = navigator.geolocation.watchPosition(handlePositionChange, handleError, {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 8000,
      });
    }

    return () => {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current);
    };
  }, [API_URL]);

  const nearestInfo = useMemo(() => {
    if (!userLocation) {
      return { distanceLabel: '--', subLabel: 'Locating', corridor: 'Wildlife Corridor Radar' };
    }
    const userLatLng = L.latLng(userLocation.lat, userLocation.lng);
    let minMeters = Infinity;
    let nearestName = 'Active Forest Corridor';

    sightings.forEach((s) => {
      if (s.location?.coordinates) {
        const [lng, lat] = s.location.coordinates;
        const d = userLatLng.distanceTo(L.latLng(lat, lng));
        if (d < minMeters) {
          minMeters = d;
          nearestName = s.description?.split('Notes:')[1]?.trim() || 'Live Sighting Zone';
        }
      }
    });

    STATIC_ZONES.forEach((z) => {
      const d = userLatLng.distanceTo(L.latLng(z.lat, z.lng));
      if (d < minMeters) {
        minMeters = d;
        nearestName = z.name;
      }
    });

    if (!Number.isFinite(minMeters)) {
      return { distanceLabel: 'Clear', subLabel: 'Safe', corridor: 'Corridor Network' };
    }
    const distanceLabel =
      minMeters < 1000 ? `${Math.round(minMeters)}m` : `${(minMeters / 1000).toFixed(1)}km`;
    return {
      distanceLabel,
      subLabel: minMeters <= 2000 ? 'Ahead' : 'Clear',
      corridor: nearestName,
    };
  }, [userLocation, sightings]);

  const isAlertActive = dangerAlerts.length > 0 || previewAlert;

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.driveMode} variant="stack" onBack={() => navigate('/dashboard')} />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin py-space-md gap-space-md flex-1">
          {/* Top Status Banner (Alert / Safe Corridor) */}
          <div
            className={`w-full rounded-2xl p-space-md shadow-xl flex items-center justify-between gap-space-sm transition-colors duration-300 ${
              isAlertActive
                ? 'bg-error-container text-on-error-container'
                : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            <div className="flex items-center gap-space-sm min-w-0">
              <div
                className={`relative flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
                  isAlertActive ? 'bg-on-error-container/15' : 'bg-on-secondary-container/15'
                }`}
              >
                {isAlertActive && (
                  <span className="absolute inset-0 rounded-full bg-on-error-container/30 animate-ping" />
                )}
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isAlertActive ? 'warning' : 'verified_user'}
                </span>
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs flex-wrap">
                  <span
                    className={`font-label text-label-sm uppercase tracking-wider px-2 py-0.5 rounded ${
                      isAlertActive
                        ? 'bg-on-error-container/20 text-on-error-container'
                        : 'bg-on-secondary-container/20 text-on-secondary-container'
                    }`}
                  >
                    {isAlertActive ? t.common.critical : t.common.clear}
                  </span>
                  {dangerAlerts.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setPreviewAlert((prev) => !prev)}
                      className="font-label text-label-sm uppercase underline opacity-85 hover:opacity-100 transition-opacity"
                    >
                      {previewAlert ? t.driveMode.previewSafe : t.driveMode.testAlert}
                    </button>
                  )}
                </div>
                <p className="font-headline text-headline-sm uppercase tracking-tight truncate mt-0.5">
                  {isAlertActive
                    ? dangerAlerts.length > 0
                      ? `${t.driveMode.alertAhead} — ${dangerAlerts.length}`
                      : `${t.driveMode.alertAhead} — ${nearestInfo.distanceLabel}`
                    : t.driveMode.safeBanner}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label={isMuted ? 'Unmute Audio Alarm' : 'Mute Audio Alarm'}
              onClick={() => setIsMuted((prev) => !prev)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 active:scale-95 transition-transform ${
                isAlertActive ? 'bg-on-error-container/15' : 'bg-on-secondary-container/15'
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>
          </div>

          {/* Live Navigation Map HUD */}
          <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden bg-surface-container-low shadow-xl border border-border-subtle">
            <MapContainer
              center={userLocation ? [userLocation.lat, userLocation.lng] : [6.467, 80.95]}
              zoom={userLocation ? 14 : 8}
              className="w-full h-full z-0"
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
              {userLocation && (
                <>
                  <RecenterMap lat={userLocation.lat} lng={userLocation.lng} trigger={recenterTick} />
                  <Marker position={[userLocation.lat, userLocation.lng]} icon={driverMarkerIcon}>
                    <Popup>{t.driveMode.yourVehicle}</Popup>
                  </Marker>
                </>
              )}

              {STATIC_ZONES.map((zone) => (
                <Circle
                  key={zone.id}
                  center={[zone.lat, zone.lng]}
                  radius={zone.radius}
                  pathOptions={{
                    color: '#3D8361',
                    fillColor: '#3D8361',
                    fillOpacity: 0.16,
                    weight: 2,
                    dashArray: '6 6',
                  }}
                />
              ))}

              {sightings.map((sighting) => {
                if (!sighting.location?.coordinates) return null;
                const [lng, lat] = sighting.location.coordinates;
                return (
                  <React.Fragment key={sighting._id}>
                    <Marker position={[lat, lng]} icon={sightingIcon}>
                      <Popup>
                        <strong className="font-body text-body-sm">
                          {sighting.description || 'Elephant Sighting'}
                        </strong>
                      </Popup>
                    </Marker>
                    <Circle
                      center={[lat, lng]}
                      radius={2000}
                      pathOptions={{
                        color: '#BA1A1A',
                        fillColor: '#BA1A1A',
                        fillOpacity: 0.25,
                        weight: 1,
                      }}
                    />
                  </React.Fragment>
                );
              })}
            </MapContainer>

            {/* Top-Left Corridor Pill */}
            <div className="absolute top-3 left-3 z-[450] bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-space-xs shadow-md border border-border-subtle/70 max-w-[75%]">
              <span
                className="material-symbols-outlined text-primary text-base shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                navigation
              </span>
              <span className="font-label text-label-md text-on-surface uppercase truncate">
                {gpsError ? gpsError : nearestInfo.corridor}
              </span>
            </div>

            {/* Top-Right GPS Lock */}
            <button
              type="button"
              aria-label="Center on vehicle"
              onClick={() => setRecenterTick((t) => t + 1)}
              className="absolute top-3 right-3 z-[450] bg-surface/90 backdrop-blur-md w-10 h-10 rounded-xl flex items-center justify-center shadow-md border border-border-subtle/70 active:scale-95 transition-transform"
            >
              <span
                className="material-symbols-outlined text-secondary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                my_location
              </span>
            </button>
          </div>

          {/* Telemetry Readout Pair: Speed & Distance to Risk Zone */}
          <div className="grid grid-cols-2 gap-space-md w-full">
            <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between shadow-md border border-border-subtle/60">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                {t.driveMode.currentSpeed}
              </span>
              <div className="flex items-baseline gap-space-xs mt-1">
                <span className="font-display text-display-lg-mobile text-on-surface tabular-nums">
                  {speed}
                </span>
                <span className="font-headline text-headline-sm text-on-surface-variant">km/h</span>
              </div>
            </div>

            <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between shadow-md border border-border-subtle/60">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                {t.driveMode.nearestRisk}
              </span>
              <div className="flex items-baseline gap-space-xs mt-1">
                <span
                  className={`font-display text-display-lg-mobile tabular-nums ${
                    isAlertActive ? 'text-error' : 'text-primary'
                  }`}
                >
                  {isAlertActive && previewAlert && dangerAlerts.length === 0
                    ? '450m'
                    : nearestInfo.distanceLabel}
                </span>
                <span
                  className={`font-label text-label-md uppercase ${
                    isAlertActive ? 'text-error' : 'text-secondary'
                  }`}
                >
                  {isAlertActive ? t.driveMode.ahead : nearestInfo.subLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom HUD Action Bar */}
          <div className="flex flex-col gap-space-sm w-full mt-auto pb-space-sm">
            <button
              type="button"
              onClick={() => navigate('/report')}
              className="w-full h-16 rounded-2xl bg-primary-container hover:bg-primary-hover text-on-primary-container shadow-xl flex items-center justify-center gap-space-sm active:scale-[0.98] transition-all"
            >
              <span
                className="material-symbols-outlined text-2xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                add_alert
              </span>
              <span className="font-headline text-headline-md uppercase tracking-wide">
                {t.driveMode.quickReport}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-center gap-space-xs active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-lg">close</span>
              <span className="font-label text-label-lg uppercase">{t.driveMode.exitDriveMode}</span>
            </button>
          </div>
        </div>
      </main>

      <AiAssistantOverlay
        hasBottomNav={false}
        activeAlertCount={dangerAlerts.length || sightings.length}
        corridorName={nearestInfo.corridor}
      />
    </div>
  );
}
