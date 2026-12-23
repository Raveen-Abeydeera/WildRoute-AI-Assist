import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import { MapContainer, TileLayer, Marker, Circle, useMap } from 'react-leaflet';
import { useTheme } from '../context/ThemeContext';
import TopHeader from '../components/TopHeader';
import BottomNav from '../components/BottomNav';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { DEMO_SIGHTINGS, isDemoSession } from '../data/demoData';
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

const userIcon = new L.DivIcon({
  className: 'user-location-marker',
  html: '<div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;"><span style="position:absolute;width:36px;height:36px;border-radius:9999px;background:rgba(34,107,74,0.28);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span><span style="width:16px;height:16px;border-radius:9999px;background:#226B4A;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(24,28,27,0.35);"></span></div>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const getSightingIcon = (status, timeLabel = '') => {
  const isVerified = status === 'verified';
  const bg = isVerified ? '#FFDAD6' : '#1C6758';
  const fg = isVerified ? '#93000A' : '#FFFFFF';
  const symbol = isVerified ? 'warning' : 'pets';
  const pill = timeLabel
    ? `<div style="padding:2px 8px;border-radius:9999px;background:${bg};color:${fg};font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.2);margin-bottom:3px;">${timeLabel}</div>`
    : '';
  return new L.DivIcon({
    className: 'stitch-map-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">${pill}<div style="width:38px;height:38px;border-radius:9999px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(0,0,0,0.28);border:2px solid #FFFFFF;"><span class="material-symbols-outlined" style="font-size:20px;font-variation-settings:'FILL' 1;">${symbol}</span></div></div>`,
    iconSize: [44, 58],
    iconAnchor: [22, 29],
  });
};

const RISK_ZONES = [
  { id: 'z1', name: 'Buttala–Kataragama Road (B35)', lat: 6.55, lng: 81.3, radius: 10000, level: 'Critical' },
  { id: 'z2', name: 'Habarana–Minneriya–Kaudulla', lat: 8.036, lng: 80.835, radius: 8000, level: 'High' },
  { id: 'z3', name: 'Yala National Park Vicinity', lat: 6.375, lng: 81.52, radius: 12000, level: 'Critical' },
  { id: 'z4', name: 'Trincomalee Road (via Habarana)', lat: 8.15, lng: 80.95, radius: 6000, level: 'Moderate' },
  { id: 'z5', name: 'Udawalawe & Lunugamwehera', lat: 6.467, lng: 80.95, radius: 9000, level: 'High' },
  { id: 'z6', name: 'Ampara HEC Hotspot', lat: 7.28, lng: 81.67, radius: 10000, level: 'Critical' },
];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active <1hr' },
  { id: 'high-risk', label: 'High Risk Zones' },
  { id: 'herd', label: 'Herd Sightings' },
];

function MapController({ target, trigger }) {
  const map = useMap();
  useEffect(() => {
    if (target && target.lat && target.lng) {
      map.flyTo([target.lat, target.lng], target.zoom || 12, { duration: 0.7 });
    }
  }, [target, trigger, map]);
  return null;
}

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Just now';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
};

const parseSightingTitle = (desc) => {
  if (!desc) return 'Wild Elephant Sighting';
  if (desc.includes('Notes:')) {
    const notes = desc.split('Notes:')[1]?.trim();
    if (notes) return notes;
  }
  return desc;
};

const parseSightingSub = (sighting) => {
  const lat = sighting?.location?.coordinates?.[1];
  const lng = sighting?.location?.coordinates?.[0];
  if (typeof lat === 'number' && typeof lng === 'number') {
    return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
  }
  return 'Active Wildlife Corridor';
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { t } = useLanguage();

  const filterChips = [
    { id: 'all', label: t.dashboard.filters.all },
    { id: 'active', label: t.dashboard.filters.recent },
    { id: 'high-risk', label: t.dashboard.filters.highRisk },
    { id: 'herd', label: t.dashboard.filters.herds },
  ];

  const [userLocation, setUserLocation] = useState(null);
  const [mapTarget, setMapTarget] = useState({ lat: 7.28, lng: 80.95, zoom: 8 });
  const [flyTrigger, setFlyTrigger] = useState(0);
  const [sightings, setSightings] = useState([]);
  const [loadingSightings, setLoadingSightings] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedSighting, setSelectedSighting] = useState(null);
  const [sheetMinimized, setSheetMinimized] = useState(false);

  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]');
      return raw.map((item) => item._id || item.id);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchSightings = async () => {
      if (isDemoSession()) {
        setSightings(DEMO_SIGHTINGS);
        setSelectedSighting(DEMO_SIGHTINGS[0]);
        setLoadingSightings(false);
        return;
      }
      try {
        const response = await fetch(`${API_URL}/api/sightings`);
        const data = await response.json();
        if (response.ok && Array.isArray(data)) {
          setSightings(data);
          if (data.length > 0) {
            setSelectedSighting(data[0]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch sightings:', error);
      } finally {
        setLoadingSightings(false);
      }
    };
    fetchSightings();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(coords);
          setMapTarget({ ...coords, zoom: 12 });
          setFlyTrigger((c) => c + 1);
        },
        (err) => console.error('GPS Error:', err),
        { enableHighAccuracy: true }
      );
    }
  }, [API_URL]);

  const filteredSightings = useMemo(() => {
    return sightings.filter((s) => {
      const text = `${s.description || ''} ${s.status || ''}`.toLowerCase();
      if (searchQuery.trim() && !text.includes(searchQuery.trim().toLowerCase())) {
        return false;
      }
      if (activeFilter === 'active') {
        const ageMs = Date.now() - new Date(s.createdAt).getTime();
        return ageMs <= 60 * 60 * 1000;
      }
      if (activeFilter === 'herd') {
        return text.includes('herd') || text.includes('2-5') || text.includes('6-15') || text.includes('15+');
      }
      if (activeFilter === 'high-risk') {
        return s.status === 'verified' || text.includes('aggressive') || text.includes('crossing');
      }
      return true;
    });
  }, [sightings, searchQuery, activeFilter]);

  const filteredRiskZones = useMemo(() => {
    if (!searchQuery.trim()) return RISK_ZONES;
    const q = searchQuery.trim().toLowerCase();
    return RISK_ZONES.filter((z) => z.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const activeSheetSighting = selectedSighting || filteredSightings[0] || null;

  const distanceText = useMemo(() => {
    if (!userLocation || !activeSheetSighting?.location?.coordinates) return 'Live telemetry';
    const [lng, lat] = activeSheetSighting.location.coordinates;
    const distMeters = L.latLng(userLocation.lat, userLocation.lng).distanceTo(L.latLng(lat, lng));
    if (distMeters < 1000) return `${Math.round(distMeters)}m away`;
    return `${(distMeters / 1000).toFixed(1)}km away`;
  }, [userLocation, activeSheetSighting]);

  const handleRecenter = () => {
    if (userLocation) {
      setMapTarget({ ...userLocation, zoom: 13 });
      setFlyTrigger((c) => c + 1);
    } else if (filteredRiskZones.length > 0) {
      const z = filteredRiskZones[0];
      setMapTarget({ lat: z.lat, lng: z.lng, zoom: 10 });
      setFlyTrigger((c) => c + 1);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && filteredRiskZones.length > 0) {
      const z = filteredRiskZones[0];
      setMapTarget({ lat: z.lat, lng: z.lng, zoom: 11 });
      setFlyTrigger((c) => c + 1);
    }
  };

  const toggleSaveSighting = (sighting) => {
    if (!sighting) return;
    const id = sighting._id;
    try {
      const existing = JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]');
      const exists = existing.some((item) => (item._id || item.id) === id);
      let next;
      if (exists) {
        next = existing.filter((item) => (item._id || item.id) !== id);
      } else {
        next = [
          {
            _id: id,
            title: parseSightingTitle(sighting.description),
            locationText: parseSightingSub(sighting),
            status: sighting.status,
            createdAt: sighting.createdAt,
            imageUrl: sighting.imageUrl || null,
          },
          ...existing,
        ];
      }
      localStorage.setItem('wildroute_saved_sightings', JSON.stringify(next));
      setSavedIds(next.map((item) => item._id || item.id));
    } catch (err) {
      console.error('Failed to save sighting:', err);
    }
  };

  const isCurrentSaved = activeSheetSighting ? savedIds.includes(activeSheetSighting._id) : false;

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.explore} variant="tab" />

      <main className="relative flex-1 w-full pt-16 pb-20 flex flex-col overflow-hidden">
        <div className="relative w-full flex-1 min-h-[calc(100vh-144px)] bg-surface-container-lowest overflow-hidden">
          {/* Interactive Leaflet Map */}
          <MapContainer
            center={[mapTarget.lat, mapTarget.lng]}
            zoom={mapTarget.zoom}
            className="w-full h-full min-h-[calc(100vh-144px)] z-0"
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            <MapController target={mapTarget} trigger={flyTrigger} />

            {userLocation && (
              <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon} />
            )}

            {/* Historical Risk Zones */}
            {filteredRiskZones.map((zone) => (
              <Circle
                key={zone.id}
                center={[zone.lat, zone.lng]}
                radius={zone.radius}
                pathOptions={{
                  color: zone.level === 'Critical' ? '#BA1A1A' : '#3D8361',
                  fillColor: zone.level === 'Critical' ? '#BA1A1A' : '#3D8361',
                  fillOpacity: 0.2,
                  weight: 1.5,
                  dashArray: '6 6',
                }}
                eventHandlers={{
                  click: () => {
                    setMapTarget({ lat: zone.lat, lng: zone.lng, zoom: 11 });
                    setFlyTrigger((c) => c + 1);
                  },
                }}
              />
            ))}

            {/* Live Sighting Markers */}
            {filteredSightings.map((sighting) => {
              if (!sighting.location?.coordinates) return null;
              const [lng, lat] = sighting.location.coordinates;
              const isVerified = sighting.status === 'verified';
              return (
                <React.Fragment key={sighting._id}>
                  <Marker
                    position={[lat, lng]}
                    icon={getSightingIcon(sighting.status, formatTimeAgo(sighting.createdAt))}
                    eventHandlers={{
                      click: () => {
                        setSelectedSighting(sighting);
                        setSheetMinimized(false);
                      },
                    }}
                  />
                  <Circle
                    center={[lat, lng]}
                    radius={2000}
                    pathOptions={{
                      color: isVerified ? '#BA1A1A' : '#1C6758',
                      fillColor: isVerified ? '#BA1A1A' : '#1C6758',
                      fillOpacity: 0.22,
                      weight: 1,
                    }}
                  />
                </React.Fragment>
              );
            })}
          </MapContainer>

          {/* Top Floating Search Bar & Filter Chips */}
          <div className="absolute top-3 inset-x-0 px-margin max-w-2xl mx-auto flex flex-col gap-space-sm z-[450] pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-space-sm px-space-md h-12 rounded-xl bg-surface-container-low/90 backdrop-blur-xl shadow-lg border border-border-subtle/70">
              <span className="material-symbols-outlined text-primary text-xl">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.dashboard.searchPlaceholder}
                className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="w-8 h-8 rounded-lg bg-surface-container-high/80 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              ) : (
                <button
                  type="button"
                  aria-label="Open Settings"
                  onClick={() => navigate('/settings')}
                  className="w-8 h-8 rounded-lg bg-surface-container-high/80 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">tune</span>
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-space-sm overflow-x-auto no-scrollbar pb-1">
              {filterChips.map((chip) => {
                const active = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActiveFilter(chip.id)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors ${
                      active
                        ? 'bg-primary-container text-on-primary-container shadow-md'
                        : 'bg-surface-container-low/90 backdrop-blur-md text-on-surface-variant shadow-sm border border-border-subtle/60 hover:text-on-surface'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right-Side Floating Action Controls (Recenter GPS + Start Drive Mode) */}
          <div
            className={`absolute right-margin ${
              sheetMinimized ? 'bottom-20' : 'bottom-[215px]'
            } z-[450] flex flex-col items-end gap-space-sm transition-all duration-300`}
          >
            <button
              type="button"
              aria-label="Recenter GPS"
              onClick={handleRecenter}
              className="w-11 h-11 rounded-full bg-surface-container-low/95 backdrop-blur-xl text-on-surface flex items-center justify-center shadow-lg border border-border-subtle/70 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-xl">my_location</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/drive')}
              className="flex items-center gap-space-sm px-4 h-11 rounded-full bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-lg shadow-xl active:scale-95 transition-all"
            >
              <span
                className="material-symbols-outlined text-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                directions_car
              </span>
              <span>{t.dashboard.startDriveMode}</span>
            </button>
          </div>

          {/* Bottom Floating Sighting Sheet (Stitch Screen 5) */}
          <section className="absolute bottom-0 inset-x-0 z-[460] max-w-2xl mx-auto bg-surface-container/95 backdrop-blur-xl rounded-t-2xl px-margin pt-space-sm pb-space-md shadow-2xl border-t border-border-subtle">
            <button
              type="button"
              aria-label={sheetMinimized ? 'Expand sighting card' : 'Minimize sighting card'}
              onClick={() => setSheetMinimized((prev) => !prev)}
              className="w-full flex justify-center pb-space-sm"
            >
              <span className="w-9 h-1 rounded-full bg-outline-variant" />
            </button>

            {sheetMinimized ? (
              <div
                onClick={() => setSheetMinimized(false)}
                className="flex items-center justify-between gap-space-sm cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shrink-0" />
                  <span className="font-headline text-title-md text-on-surface truncate">
                    {activeSheetSighting
                      ? parseSightingTitle(activeSheetSighting.description)
                      : t.dashboard.allMonitored}
                  </span>
                </div>
                <span className="font-label text-label-sm text-primary uppercase shrink-0">
                  {t.common.expand}
                </span>
              </div>
            ) : loadingSightings ? (
              <div className="flex items-center gap-space-md py-space-sm">
                <div className="w-16 h-16 rounded-xl bg-surface-container-high animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-28 rounded bg-surface-container-high animate-pulse" />
                  <div className="h-5 w-48 rounded bg-surface-container-high animate-pulse" />
                  <div className="h-3 w-36 rounded bg-surface-container-high animate-pulse" />
                </div>
              </div>
            ) : activeSheetSighting ? (
              <>
                <div className="flex items-start gap-space-md">
                  {activeSheetSighting.imageUrl ? (
                    <img
                      src={activeSheetSighting.imageUrl}
                      alt="Reported wildlife sighting"
                      className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-md bg-surface-container-high"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-primary-container/15 text-primary flex items-center justify-center shrink-0 shadow-sm">
                      <span
                        className="material-symbols-outlined text-3xl"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        pets
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-space-xs flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded font-label text-label-sm uppercase tracking-wider ${
                          activeSheetSighting.status === 'verified'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-primary-container text-on-primary-container'
                        }`}
                      >
                        {activeSheetSighting.status === 'verified' ? t.common.critical : t.common.moderate}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                        <span
                          className="material-symbols-outlined text-xs"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          {activeSheetSighting.status === 'verified' ? 'verified' : 'schedule'}
                        </span>
                        <span>
                          {activeSheetSighting.status === 'verified'
                            ? t.dashboard.verifiedByRanger
                            : t.dashboard.communityReport}
                        </span>
                      </span>
                    </div>

                    <h2 className="font-headline text-headline-sm text-on-surface truncate">
                      {parseSightingTitle(activeSheetSighting.description)}
                    </h2>
                    <p className="font-mono text-body-sm text-on-surface-variant truncate">
                      {parseSightingSub(activeSheetSighting)}
                    </p>
                    <p className="font-label text-label-sm text-primary">
                      {distanceText} • {formatTimeAgo(activeSheetSighting.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-space-sm mt-space-md">
                  <button
                    type="button"
                    onClick={() => navigate(`/sighting/${activeSheetSighting._id}`)}
                    className="h-12 rounded-xl bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-lg flex items-center justify-center gap-space-xs shadow-md active:scale-95 transition-all"
                  >
                    <span>{t.common.viewFullDetails}</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveSighting(activeSheetSighting)}
                    className={`h-12 rounded-xl font-label text-label-lg flex items-center justify-center gap-space-xs shadow-sm active:scale-95 transition-all ${
                      isCurrentSaved
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container-highest text-on-surface'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: isCurrentSaved ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      {isCurrentSaved ? 'bookmark' : 'bookmark_border'}
                    </span>
                    <span>{isCurrentSaved ? t.common.saved : t.common.save}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-space-sm">
                <div className="flex items-center gap-space-md">
                  <div className="w-14 h-14 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-sm">
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      verified_user
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase">
                      {t.common.allClear}
                    </span>
                    <h2 className="font-headline text-headline-sm text-on-surface mt-0.5">
                      {t.dashboard.noActiveTitle}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {RISK_ZONES.length} {t.dashboard.noActiveDesc}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-space-sm pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/report')}
                    className="h-11 rounded-xl bg-primary-container text-on-primary-container font-label text-label-lg flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-lg">add_alert</span>
                    <span>{t.common.reportSighting}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/alerts')}
                    className="h-11 rounded-xl bg-surface-container-highest text-on-surface font-label text-label-lg flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-lg">notifications_active</span>
                    <span>{t.common.liveAlerts}</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <BottomNav />
      <AiAssistantOverlay
        hasBottomNav={true}
        activeAlertCount={sightings.length}
        corridorName={
          activeSheetSighting
            ? parseSightingTitle(activeSheetSighting.description)
            : 'Sri Lanka Elephant Corridors'
        }
      />
    </div>
  );
}
