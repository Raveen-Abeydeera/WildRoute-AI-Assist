import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config/api';
import TopHeader from '../components/TopHeader';
import BottomNav from '../components/BottomNav';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { DEMO_SIGHTINGS, isDemoSession } from '../data/demoData';

const timeAgo = (dateString) => {
  if (!dateString) return 'Just now';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(dateString).getTime()) / 60000));
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
};

const getCleanTitle = (desc) => {
  if (!desc) return 'Elephant sighting reported along corridor';
  if (desc.includes('Notes:')) {
    const notes = desc.split('Notes:')[1]?.trim();
    if (notes) return notes;
  }
  return desc;
};

export default function Alerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'nearby' | 'high-risk'
  const [selectedAlert, setSelectedAlert] = useState(null);

  const fetchAlerts = useCallback(async () => {
    setScanning(true);
    if (isDemoSession()) {
      setAlerts(DEMO_SIGHTINGS);
      setLoading(false);
      setTimeout(() => setScanning(false), 400);
      return;
    }
    try {
      const res = await axios.get(`${API_URL}/api/sightings`);
      setAlerts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to fetch alerts', err);
    } finally {
      setLoading(false);
      setTimeout(() => setScanning(false), 500);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (filter === 'high-risk') {
        return (
          alert.status === 'verified' ||
          (alert.description || '').toLowerCase().includes('aggressive')
        );
      }
      if (filter === 'nearby') {
        const ageMs = Date.now() - new Date(alert.createdAt).getTime();
        return ageMs <= 2 * 60 * 60 * 1000;
      }
      return true;
    });
  }, [alerts, filter]);

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title="Alerts" variant="tab" />

      <main className="flex flex-col relative w-full pt-16 pb-24 bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin pb-space-xl gap-space-md">
          {/* Top Header & Live Status */}
          <div className="flex items-center justify-between pt-space-md">
            <div className="flex items-center gap-space-sm">
              <h2 className="font-headline text-headline-lg uppercase tracking-tight text-on-surface">
                Live Alerts
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm uppercase">
                <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
                Live
              </span>
            </div>
            <button
              type="button"
              onClick={fetchAlerts}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors font-label text-label-md active:scale-95"
            >
              <span
                className={`material-symbols-outlined text-base ${scanning ? 'animate-spin' : ''}`}
              >
                radar
              </span>
              <span>Scan</span>
            </button>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Alert filters"
            className="flex items-center gap-space-sm overflow-x-auto no-scrollbar pb-1"
          >
            {[
              { id: 'all', label: 'All Alerts' },
              { id: 'nearby', label: 'Recent (<2h)' },
              { id: 'high-risk', label: 'High Risk Zones' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`shrink-0 px-4 py-2 rounded-full font-label text-label-lg transition-all active:scale-95 ${
                    active
                      ? 'bg-primary-container text-on-primary-container shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Chronological Alerts Feed */}
          <div className="flex flex-col gap-space-md">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl text-primary animate-spin">
                  radar
                </span>
                <p className="font-label text-label-md uppercase tracking-widest">
                  Scanning Corridors...
                </p>
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="rounded-2xl bg-surface-container p-space-xl flex flex-col items-center text-center gap-space-sm shadow-sm border border-border-subtle/60">
                <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm">
                  <span
                    className="material-symbols-outlined text-3xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified_user
                  </span>
                </div>
                <h3 className="font-headline text-headline-md text-on-surface">No Active Alerts</h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                  All monitored corridors in this filter are currently clear of active elephant
                  sightings.
                </p>
              </div>
            ) : (
              filteredAlerts.map((alert) => {
                const isVerified = alert.status === 'verified';
                const lat = alert.location?.coordinates?.[1];
                const lng = alert.location?.coordinates?.[0];
                return (
                  <article
                    key={alert._id}
                    onClick={() => setSelectedAlert(alert)}
                    className="group relative flex overflow-hidden rounded-2xl bg-surface-container shadow-md border border-border-subtle/60 hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <div
                      className={`w-1.5 shrink-0 ${
                        isVerified ? 'bg-error' : 'bg-primary-container'
                      }`}
                    />
                    <div className="flex flex-1 items-center justify-between gap-space-sm p-space-md min-w-0">
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <div className="flex items-center gap-space-sm flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-lg font-label text-label-sm uppercase tracking-wider ${
                              isVerified
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-primary-container text-on-primary-container'
                            }`}
                          >
                            {isVerified ? 'Critical Proximity' : 'Active Risk Zone'}
                          </span>
                          <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1">
                            <span
                              className={`material-symbols-outlined text-sm ${
                                isVerified ? 'text-error' : 'text-primary'
                              }`}
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              schedule
                            </span>
                            {timeAgo(alert.createdAt)}
                          </span>
                        </div>

                        <h3 className="font-title text-title-md text-on-surface leading-snug line-clamp-2">
                          {getCleanTitle(alert.description)}
                        </h3>

                        <div className="flex items-center gap-1.5 text-on-surface-variant font-mono text-body-sm">
                          <span className="material-symbols-outlined text-base text-primary">
                            route
                          </span>
                          <span className="truncate">
                            {typeof lat === 'number' && typeof lng === 'number'
                              ? `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`
                              : 'Wildlife Corridor Telemetry'}
                          </span>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0">
                        chevron_right
                      </span>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Ranger Radio Sign-off / End of Feed */}
          <div className="flex items-center justify-center gap-space-sm py-space-md text-on-surface-variant font-body text-body-sm">
            <span className="material-symbols-outlined text-base text-primary">cell_tower</span>
            <span>Synced with WildRoute &amp; Wildlife Ranger Telemetry</span>
          </div>
        </div>
      </main>

      {/* Sighting Details Quick Modal (Stitch Screen 8) */}
      {selectedAlert && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAlert(null);
          }}
          className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center bg-neutral/45 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl bg-surface-container-low p-space-lg shadow-2xl border border-border-subtle flex flex-col gap-space-md">
            <div className="w-9 h-1 rounded-full bg-outline-variant mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-space-sm">
              <div className="flex flex-col gap-1 min-w-0">
                <span
                  className={`self-start px-2.5 py-0.5 rounded-lg font-label text-label-sm uppercase ${
                    selectedAlert.status === 'verified'
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-primary-container text-on-primary-container'
                  }`}
                >
                  {selectedAlert.status === 'verified' ? 'Critical Proximity' : 'Active Risk Zone'}
                </span>
                <h3 className="font-headline text-headline-md text-on-surface">
                  {getCleanTitle(selectedAlert.description)}
                </h3>
                <p className="font-mono text-body-sm text-on-surface-variant">
                  {selectedAlert.location?.coordinates?.[1]?.toFixed(4)}° N,{' '}
                  {selectedAlert.location?.coordinates?.[0]?.toFixed(4)}° E •{' '}
                  {timeAgo(selectedAlert.createdAt)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedAlert(null)}
                className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface shrink-0"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {selectedAlert.imageUrl && (
              <img
                src={selectedAlert.imageUrl}
                alt="Sighting preview"
                className="w-full h-36 rounded-xl object-cover bg-surface-container"
              />
            )}

            <div className="flex items-center gap-space-sm bg-surface-container p-space-md rounded-xl">
              <span className="material-symbols-outlined text-primary">campaign</span>
              <p className="font-body text-body-sm text-on-surface-variant">
                Reduce speed to 20 km/h. Keep headlights on low beam and maintain at least 50m–100m
                distance from wild elephants.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-space-sm">
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedAlert._id;
                  setSelectedAlert(null);
                  navigate(`/sighting/${targetId}`);
                }}
                className="h-12 rounded-xl bg-primary-container text-on-primary-container font-label text-label-md uppercase tracking-wide flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-lg">visibility</span>
                <span>Full Details</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedAlert(null);
                  navigate('/drive');
                }}
                className="h-12 rounded-xl bg-secondary-container text-on-secondary-container font-label text-label-md uppercase tracking-wide flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-lg">navigation</span>
                <span>Drive Mode</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
      <AiAssistantOverlay hasBottomNav={true} activeAlertCount={alerts.length} />
    </div>
  );
}
