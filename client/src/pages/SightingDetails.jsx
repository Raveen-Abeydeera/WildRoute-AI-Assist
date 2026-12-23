import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { DEMO_SIGHTINGS, isDemoSession } from '../data/demoData';
import 'leaflet/dist/leaflet.css';

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Just now';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} mins ago`;
  return `${Math.floor(mins / 60)} hrs ago`;
};

const parseDescription = (desc = '') => {
  let count = 'Elephant Sighting';
  let behavior = 'Active Movement';
  let notes = desc || 'Wild elephant spotted along corridor. Reduce speed and keep safe distance.';

  if (desc.includes('|')) {
    const parts = desc.split('|').map((p) => p.trim());
    parts.forEach((p) => {
      if (p.startsWith('Count:')) count = `${p.replace('Count:', '').trim()} Elephants`;
      else if (p.startsWith('Behavior:')) behavior = p.replace('Behavior:', '').trim();
      else if (p.startsWith('Notes:')) notes = p.replace('Notes:', '').trim();
    });
  }
  return { count, behavior, notes };
};

export default function SightingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [sighting, setSighting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  let storedUser = null;
  try {
    storedUser = JSON.parse(localStorage.getItem('user'));
  } catch {
    storedUser = null;
  }
  const userId = storedUser?._id || storedUser?.id;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    const fetchSighting = async () => {
      if (isDemoSession()) {
        const match = DEMO_SIGHTINGS.find((s) => s._id === id) || DEMO_SIGHTINGS[0];
        setSighting(match);
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${API_URL}/api/sightings/${id}`);
        setSighting(res.data);
      } catch (err) {
        console.error('Error fetching sighting', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSighting();

    try {
      const saved = JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]');
      setIsSaved(saved.some((s) => (s._id || s.id) === id));
    } catch {
      setIsSaved(false);
    }
  }, [id, API_URL]);

  const handleToggleSave = () => {
    if (!sighting) return;
    try {
      const saved = JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]');
      const exists = saved.some((s) => (s._id || s.id) === sighting._id);
      let next;
      if (exists) {
        next = saved.filter((s) => (s._id || s.id) !== sighting._id);
        setIsSaved(false);
        showToast('Removed from saved sightings.');
      } else {
        const parsed = parseDescription(sighting.description);
        next = [
          {
            _id: sighting._id,
            title: parsed.notes || parsed.count,
            locationText: `${sighting.location?.coordinates?.[1]?.toFixed(4) || 'N/A'}° N, ${
              sighting.location?.coordinates?.[0]?.toFixed(4) || 'N/A'
            }° E`,
            status: sighting.status,
            createdAt: sighting.createdAt,
            imageUrl: sighting.imageUrl || null,
          },
          ...saved,
        ];
        setIsSaved(true);
        showToast('Sighting saved to your corridor log.');
      }
      localStorage.setItem('wildroute_saved_sightings', JSON.stringify(next));
    } catch {
      showToast('Unable to update saved sightings.');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Alert link copied for nearby drivers.');
  };

  const handleCopyGps = (gpsString) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(gpsString).catch(() => {});
    }
    showToast(`GPS coordinates copied: ${gpsString}`);
  };

  const handleConfirm = async () => {
    if (isDemoSession()) {
      setSighting((prev) => ({
        ...prev,
        confirmations: [...(prev.confirmations || []), userId || 'demo-user'],
      }));
      showToast('Thank you! Sighting timer refreshed for nearby drivers.');
      return;
    }
    try {
      const res = await axios.post(`${API_URL}/api/sightings/${id}/confirm`, { userId });
      setSighting(res.data);
      showToast('Thank you! Sighting timer refreshed for nearby drivers.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to confirm sighting.');
    }
  };

  const handleSafe = async () => {
    if (isDemoSession()) {
      setSighting((prev) => ({
        ...prev,
        safeVotes: [...(prev.safeVotes || []), userId || 'demo-user'],
      }));
      showToast('Vote counted! Rangers will verify shortly.');
      return;
    }
    try {
      const res = await axios.post(`${API_URL}/api/sightings/${id}/safe`, { userId });
      setSighting(res.data);
      if (res.data.status === 'resolved') {
        showToast('Safe Zone Confirmed! Alert cleared from the map.');
        setTimeout(() => navigate('/dashboard'), 1200);
      } else {
        showToast(
          `Vote counted! ${Math.max(0, 3 - (res.data.safeVotes?.length || 0))} more votes needed to clear.`
        );
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit safe vote.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col">
        <TopHeader title={t.headers.sightingDetails} variant="stack" />
        <div className="flex-1 flex flex-col items-center justify-center pt-16 gap-3">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin">
            progress_activity
          </span>
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Loading Corridor Report...
          </span>
        </div>
      </div>
    );
  }

  if (!sighting) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex flex-col">
        <TopHeader title={t.headers.sightingDetails} variant="stack" />
        <div className="flex-1 flex flex-col items-center justify-center pt-16 px-margin text-center gap-space-md">
          <span className="material-symbols-outlined text-5xl text-outline">search_off</span>
          <h2 className="font-headline text-headline-md text-on-surface">Sighting Not Found</h2>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 h-12 rounded-xl bg-primary-container text-on-primary-container font-label text-label-lg"
          >
            Back to Explore Map
          </button>
        </div>
      </div>
    );
  }

  const parsed = parseDescription(sighting.description);
  const lat = sighting.location?.coordinates?.[1];
  const lng = sighting.location?.coordinates?.[0];
  const gpsString =
    typeof lat === 'number' && typeof lng === 'number'
      ? `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`
      : 'Coordinates unavailable';
  const isVerified = sighting.status === 'verified';
  const isAuthor = sighting.user?._id === userId;
  const alreadyConfirmed = sighting.confirmations?.includes(userId);
  const alreadyVotedSafe = sighting.safeVotes?.includes(userId);

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.sightingDetails} variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-space-xl bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto">
          {/* Full-width Header Photo with Overlay Controls */}
          <div className="relative w-full h-64 bg-surface-container-high overflow-hidden">
            {sighting.imageUrl ? (
              <img
                src={sighting.imageUrl}
                alt="Wildlife sighting evidence"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-container via-secondary-container to-tertiary flex flex-col items-center justify-center text-white/80">
                <span
                  className="material-symbols-outlined text-6xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  pets
                </span>
                <span className="font-label text-label-sm uppercase tracking-widest mt-2">
                  Field Corridor Report
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/25 to-surface/55" />

            {/* Top Overlay Controls */}
            <div className="absolute top-space-md inset-x-margin flex items-center justify-between">
              <button
                type="button"
                aria-label="Go Back"
                onClick={() => navigate(-1)}
                className="w-11 h-11 rounded-full bg-surface/85 backdrop-blur-md flex items-center justify-center text-on-surface shadow-md active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <div className="flex items-center gap-space-sm">
                <button
                  type="button"
                  aria-label="Save Sighting"
                  onClick={handleToggleSave}
                  className={`w-11 h-11 rounded-full bg-surface/85 backdrop-blur-md flex items-center justify-center shadow-md active:scale-95 transition-transform ${
                    isSaved ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    bookmark
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Share Sighting"
                  onClick={handleShare}
                  className="w-11 h-11 rounded-full bg-surface/85 backdrop-blur-md flex items-center justify-center text-on-surface shadow-md active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined">share</span>
                </button>
              </div>
            </div>

            {/* Bottom Verified & Timestamp Chips */}
            <div className="absolute bottom-space-md inset-x-margin flex items-center justify-between gap-space-sm">
              <div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-secondary-container text-on-secondary-container shadow-sm">
                <span
                  className="material-symbols-outlined text-body-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isVerified ? 'verified' : 'pending_actions'}
                </span>
                <span className="font-label text-label-sm uppercase">
                  {isVerified ? t.sightingDetails.verifiedByRanger : t.sightingDetails.pendingVerification}
                </span>
              </div>
              <div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-surface/90 backdrop-blur-md text-on-surface">
                <span className="material-symbols-outlined text-body-sm text-primary">schedule</span>
                <span className="font-label text-label-sm">{formatTimeAgo(sighting.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Critical Proximity Alert Banner */}
          <div className="mx-margin mt-space-md rounded-2xl bg-error-container text-on-error-container px-space-md py-space-sm shadow-lg flex items-center justify-between gap-space-sm">
            <div className="flex items-center gap-space-sm min-w-0">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-error" />
              </span>
              <div className="min-w-0">
                <p className="font-headline text-headline-sm uppercase tracking-wide truncate">
                  {isVerified ? t.sightingDetails.criticalBanner : t.sightingDetails.advisoryBanner}
                </p>
                <p className="font-body text-body-sm opacity-90 truncate">
                  {t.sightingDetails.advisoryTip}
                </p>
              </div>
            </div>
            <span
              className="material-symbols-outlined shrink-0"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              warning
            </span>
          </div>

          {/* Main Content Stack */}
          <div className="px-margin mt-space-md flex flex-col gap-space-md">
            {/* Location & GPS Card */}
            <div className="rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60 flex flex-col gap-space-sm">
              <div className="flex items-start justify-between gap-space-sm">
                <div className="min-w-0">
                  <p className="font-label text-label-sm uppercase text-primary">{t.sightingDetails.corridorLocation}</p>
                  <h2 className="font-headline text-headline-md text-on-surface mt-0.5">
                    {parsed.notes}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Copy GPS Coordinates"
                  onClick={() => handleCopyGps(gpsString)}
                  className="shrink-0 w-10 h-10 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-center active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-title-md">content_copy</span>
                </button>
              </div>

              <div className="flex items-center gap-space-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-body-md text-primary">
                  my_location
                </span>
                <span className="font-mono text-body-md">{gpsString}</span>
              </div>

              {/* Mini Embedded Leaflet Map */}
              {typeof lat === 'number' && typeof lng === 'number' && (
                <div className="relative w-full h-40 rounded-xl overflow-hidden mt-space-xs shadow-sm border border-border-subtle">
                  <MapContainer
                    center={[lat, lng]}
                    zoom={13}
                    className="w-full h-full z-0"
                    zoomControl={false}
                    dragging={false}
                    scrollWheelZoom={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[lat, lng]} />
                    <Circle
                      center={[lat, lng]}
                      radius={1200}
                      pathOptions={{ color: '#BA1A1A', fillColor: '#BA1A1A', fillOpacity: 0.22 }}
                    />
                  </MapContainer>
                  <div className="absolute bottom-2 left-2 right-2 z-[400] flex items-center justify-between pointer-events-none">
                    <span className="px-2.5 py-1 rounded-lg bg-surface/90 backdrop-blur-md font-label text-label-sm text-on-surface shadow-sm">
                      {t.sightingDetails.highDensity}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-primary-container text-on-primary-container font-label text-label-sm shadow-sm uppercase">
                      {sighting.status}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Herd & Behavior Card */}
            <div className="rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60 flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-11 h-11 rounded-xl bg-primary-container/15 text-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    pets
                  </span>
                </div>
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    {t.sightingDetails.herdComposition}
                  </p>
                  <p className="font-headline text-headline-sm text-on-surface">{parsed.count}</p>
                </div>
              </div>

              {/* Behavior & Verification Tags */}
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-error-container text-on-error-container font-label text-label-md">
                  <span className="material-symbols-outlined text-body-sm">directions_walk</span>
                  {parsed.behavior}
                </span>
                <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-primary-container text-on-primary-container font-label text-label-md">
                  <span className="material-symbols-outlined text-body-sm">groups</span>
                  {sighting.confirmations?.length || 0} {t.sightingDetails.confirmations}
                </span>
                <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-md">
                  <span className="material-symbols-outlined text-body-sm">check_circle</span>
                  {sighting.safeVotes?.length || 0}/3 {t.sightingDetails.safeVotes}
                </span>
              </div>
            </div>

            {/* Reporter Card */}
            <div className="rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60 flex items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm min-w-0">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-title-lg shrink-0">
                  {(sighting.user?.fullName || 'C').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-space-xs">
                    <p className="font-title text-title-md text-on-surface truncate">
                      {sighting.user?.fullName || 'Community Scout'}
                    </p>
                    <span
                      className="material-symbols-outlined text-secondary text-body-md shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      shield
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">
                    &ldquo;{parsed.notes}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="grid grid-cols-2 gap-space-sm pt-space-xs">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={alreadyConfirmed || isAuthor}
                className="h-12 px-space-md rounded-xl bg-primary-container hover:bg-primary-hover text-on-primary-container font-label text-label-md flex items-center justify-center gap-space-xs shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-title-md">visibility</span>
                <span className="truncate">
                  {isAuthor
                    ? 'Your Report'
                    : alreadyConfirmed
                      ? t.sightingDetails.confirmed
                      : t.sightingDetails.iSeeItToo}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSafe}
                disabled={alreadyVotedSafe || isAuthor}
                className="h-12 px-space-md rounded-xl bg-surface-container-highest hover:bg-surface-container-high text-on-surface font-label text-label-md flex items-center justify-center gap-space-xs shadow-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-title-md text-secondary">
                  check_circle
                </span>
                <span className="truncate">
                  {isAuthor
                    ? 'Cannot Vote'
                    : alreadyVotedSafe
                      ? t.sightingDetails.votedSafe
                      : t.sightingDetails.safeNow}
                </span>
              </button>
            </div>

            {/* Live Feedback Toast */}
            {toast && (
              <div className="rounded-xl bg-secondary-container text-on-secondary-container px-space-md py-space-sm font-label text-label-md text-center shadow-md">
                {toast}
              </div>
            )}
          </div>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} activeAlertCount={1} corridorName={parsed.notes} />
    </div>
  );
}
