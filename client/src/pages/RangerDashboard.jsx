import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import ElephantAnalyticsChart from '../components/ElephantAnalyticsChart';
import PeakConflictHoursChart from '../components/PeakConflictHoursChart';
import DangerousRoutesChart from '../components/DangerousRoutesChart';
import { DEMO_SIGHTINGS, isDemoSession } from '../data/demoData';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const getSightingIcon = (status) => {
  const isVerified = status === 'verified';
  const bg = isVerified ? '#BA1A1A' : '#1C6758';
  return new L.DivIcon({
    className: 'ranger-sighting-marker',
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};border:2px solid #FFFFFF;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.3);">!</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
};

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Just now';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
};

export default function RangerDashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [rangerName, setRangerName] = useState('Officer');
  const [isOnDuty, setIsOnDuty] = useState(true);
  const [activeView, setActiveView] = useState('overview'); // 'overview' | 'map'
  const [pendingReports, setPendingReports] = useState([]);
  const [mapSightings, setMapSightings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchPendingReports = useCallback(async () => {
    if (isDemoSession()) {
      setPendingReports(DEMO_SIGHTINGS.filter((s) => s.status === 'pending'));
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/sightings/pending`);
      if (res.ok) {
        const data = await res.json();
        setPendingReports(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch pending reports:', error);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  const fetchMapSightings = useCallback(async () => {
    if (isDemoSession()) {
      setMapSightings(DEMO_SIGHTINGS);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/sightings`);
      if (res.ok) {
        const data = await res.json();
        setMapSightings(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch map sightings:', error);
    }
  }, [API_URL]);

  useEffect(() => {
    const userString = localStorage.getItem('user') || localStorage.getItem('userInfo');
    if (!userString) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userString);
    if (parsedUser.role !== 'ranger') {
      navigate('/dashboard');
      return;
    }

    setRangerName(parsedUser.fullName || parsedUser.name || 'Officer');
    fetchPendingReports();
    fetchMapSightings();
  }, [navigate, fetchPendingReports, fetchMapSightings]);

  const handleVerifyStatus = async (sightingId, newStatus, toastLabel) => {
    if (isDemoSession()) {
      setPendingReports((prev) => prev.filter((r) => r._id !== sightingId));
      setMapSightings((prev) =>
        newStatus === 'rejected'
          ? prev.filter((r) => r._id !== sightingId)
          : prev.map((r) => (r._id === sightingId ? { ...r, status: newStatus } : r))
      );
      showToast(toastLabel || `Sighting ${newStatus}`);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/sightings/${sightingId}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setPendingReports((prev) => prev.filter((r) => r._id !== sightingId));
        setMapSightings((prev) => {
          if (newStatus === 'rejected') {
            return prev.filter((r) => r._id !== sightingId);
          }
          return prev.map((r) => (r._id === sightingId ? { ...r, status: newStatus } : r));
        });
        showToast(toastLabel || `Sighting ${newStatus}`);
      } else {
        showToast('Failed to update sighting status.');
      }
    } catch (error) {
      console.error('Network Error:', error);
      showToast('Network error updating report.');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to sign out of the Ranger Portal?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userInfo');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader
        title={t.headers.rangerDashboard}
        variant="stack"
        onBack={() => navigate('/dashboard')}
        rightAction={
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign Out"
            className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        }
      />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin pb-space-xl gap-space-lg">
          {/* Ranger Duty Banner & Action */}
          <section className="flex flex-col gap-space-sm pt-space-md">
            <div className="flex items-center justify-between gap-space-sm bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60">
              <div className="flex items-center gap-space-sm min-w-0">
                <div className="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    shield_person
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-space-xs">
                    <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-label-sm uppercase tracking-wider">
                      {t.ranger.wildlifeRanger}
                    </span>
                  </div>
                  <span
                    className={`font-body text-body-sm truncate mt-0.5 ${
                      isOnDuty ? 'text-secondary font-medium' : 'text-on-surface-variant'
                    }`}
                  >
                    {isOnDuty ? `${t.ranger.onDuty} • ${rangerName}` : `${t.ranger.standby} • ${rangerName}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isOnDuty}
                onClick={() => {
                  setIsOnDuty((prev) => {
                    const next = !prev;
                    showToast(`Duty status: ${next ? 'Active' : 'Standby'}`);
                    return next;
                  });
                }}
                className="flex items-center gap-2 bg-surface-container-high px-3 py-2 rounded-full shrink-0 transition-colors"
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isOnDuty ? 'bg-secondary animate-pulse' : 'bg-on-surface-variant'
                  }`}
                />
                <span className="font-label text-label-sm text-on-surface uppercase">
                  {isOnDuty ? t.ranger.active : t.ranger.standby}
                </span>
              </button>
            </div>

            {/* View Switcher + Add Risk Zone */}
            <div className="grid grid-cols-2 gap-space-sm">
              <button
                type="button"
                onClick={() => setActiveView(activeView === 'overview' ? 'map' : 'overview')}
                className="h-12 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl flex items-center justify-center gap-space-xs font-label text-label-md uppercase tracking-wide shadow-xs active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined text-primary">
                  {activeView === 'overview' ? 'map' : 'dashboard'}
                </span>
                <span>{activeView === 'overview' ? t.ranger.tacticalMap : t.ranger.analyticsQueue}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/report')}
                className="h-12 bg-primary-container hover:bg-primary-hover text-on-primary-container rounded-xl flex items-center justify-center gap-space-xs font-label text-label-md uppercase tracking-wide shadow-md active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined">add_location_alt</span>
                <span>{t.ranger.logRiskZone}</span>
              </button>
            </div>
          </section>

          {activeView === 'map' ? (
            /* Tactical Live Map View */
            <section className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-wide">
                  {t.ranger.tacticalLiveMap}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  {mapSightings.length} Active
                </span>
              </div>

              <div className="h-[62vh] w-full rounded-2xl overflow-hidden border border-border shadow-xl relative z-0">
                <MapContainer
                  center={[7.8731, 80.7718]}
                  zoom={7}
                  className="w-full h-full"
                  zoomControl={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap"
                  />
                  {mapSightings.map((report) => {
                    if (!report.location?.coordinates) return null;
                    const [lng, lat] = report.location.coordinates;
                    const isVerified = report.status === 'verified';
                    return (
                      <React.Fragment key={report._id}>
                        <Marker position={[lat, lng]} icon={getSightingIcon(report.status)}>
                          <Popup>
                            <div className="flex flex-col gap-2 min-w-[200px] p-1 font-body">
                              {report.imageUrl && (
                                <img
                                  src={report.imageUrl}
                                  alt="Evidence"
                                  className="w-full h-24 object-cover rounded-lg"
                                />
                              )}
                              <p className="font-title text-title-md text-on-surface">
                                {report.user?.fullName || 'Community Scout'}
                              </p>
                              <p className="text-body-sm text-on-surface-variant">
                                {report.description || 'Elephant sighting report'}
                              </p>
                              {report.user?.phone && (
                                <a
                                  href={`tel:${report.user.phone}`}
                                  className="text-label-md text-primary font-semibold flex items-center gap-1"
                                >
                                  <span className="material-symbols-outlined text-sm">call</span>
                                  {report.user.phone}
                                </a>
                              )}
                              {report.status === 'pending' && (
                                <div className="grid grid-cols-2 gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleVerifyStatus(report._id, 'verified', 'Sighting Verified')
                                    }
                                    className="py-1.5 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase"
                                  >
                                    Verify
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleVerifyStatus(report._id, 'rejected', 'Sighting Dismissed')
                                    }
                                    className="py-1.5 rounded-lg bg-error-container text-on-error-container font-label text-label-sm uppercase"
                                  >
                                    Dismiss
                                  </button>
                                </div>
                              )}
                            </div>
                          </Popup>
                        </Marker>
                        <Circle
                          center={[lat, lng]}
                          radius={2000}
                          pathOptions={{
                            color: isVerified ? '#BA1A1A' : '#1C6758',
                            fillColor: isVerified ? '#BA1A1A' : '#1C6758',
                            fillOpacity: 0.16,
                            weight: 1,
                            dashArray: '4 4',
                          }}
                        />
                      </React.Fragment>
                    );
                  })}
                </MapContainer>
              </div>
            </section>
          ) : (
            <>
              {/* 2x2 KPI Cards */}
              <section className="grid grid-cols-2 gap-space-sm">
                <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between gap-space-xs shadow-sm border border-border-subtle/60">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.ranger.activeSightings}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      visibility
                    </span>
                  </div>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-display text-display-lg-mobile text-on-surface tabular-nums">
                      {mapSightings.length}
                    </span>
                    <span className="font-label text-label-sm text-secondary">live 4h</span>
                  </div>
                </div>

                <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between gap-space-xs shadow-sm border border-border-subtle/60">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.ranger.highRiskZones}
                    </span>
                    <span
                      className="material-symbols-outlined text-error text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      warning
                    </span>
                  </div>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-display text-display-lg-mobile text-error tabular-nums">
                      6
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      monitored
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between gap-space-xs shadow-sm border border-border-subtle/60">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.ranger.pendingQueue}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      pending_actions
                    </span>
                  </div>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-display text-display-lg-mobile text-primary tabular-nums">
                      {pendingReports.length}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      to triage
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container rounded-2xl p-space-md flex flex-col justify-between gap-space-xs shadow-sm border border-border-subtle/60">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.ranger.peakWindow}
                    </span>
                    <span
                      className="material-symbols-outlined text-secondary text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      nights_stay
                    </span>
                  </div>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline text-headline-md text-on-surface">6–9 PM</span>
                  </div>
                </div>
              </section>

              {/* Corridor Analytics Section */}
              <section className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-wide">
                    {t.ranger.corridorAnalytics}
                  </h2>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    {t.ranger.liveTelemetry}
                  </span>
                </div>
                <ElephantAnalyticsChart />
                <DangerousRoutesChart />
                <PeakConflictHoursChart />
              </section>

              {/* Sightings & Risk Queue */}
              <section className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-wide">
                    {t.ranger.sightingsQueue}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-lg bg-primary-container text-on-primary-container font-label text-label-sm">
                    {pendingReports.length} {t.common.pending}
                  </span>
                </div>

                <div className="flex flex-col gap-space-sm">
                  {loading ? (
                    <div className="bg-surface-container rounded-2xl p-space-lg flex items-center justify-center gap-2 text-on-surface-variant">
                      <span className="material-symbols-outlined animate-spin text-primary">
                        progress_activity
                      </span>
                      <span className="font-label text-label-md">{t.ranger.loadingQueue}</span>
                    </div>
                  ) : pendingReports.length === 0 ? (
                    <div className="bg-surface-container rounded-2xl p-space-lg text-center flex flex-col items-center gap-space-xs border border-border-subtle/60">
                      <span className="material-symbols-outlined text-secondary text-4xl">
                        task_alt
                      </span>
                      <span className="font-title text-title-md text-on-surface">{t.common.allClear}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {t.ranger.noPending}
                      </span>
                    </div>
                  ) : (
                    pendingReports.map((report, idx) => (
                      <article
                        key={report._id}
                        className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60"
                      >
                        <div className="flex items-start gap-space-sm">
                          {report.imageUrl ? (
                            <img
                              src={report.imageUrl}
                              alt="Sighting evidence"
                              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-surface-container-high"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                              <span
                                className="material-symbols-outlined text-2xl"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                pets
                              </span>
                            </div>
                          )}

                          <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-space-xs">
                              <span
                                className={`px-2 py-0.5 rounded font-label text-label-sm uppercase ${
                                  idx === 0
                                    ? 'bg-error-container text-on-error-container'
                                    : 'bg-primary-container text-on-primary-container'
                                }`}
                              >
                                {idx === 0 ? 'Critical' : 'Pending'}
                              </span>
                              <span className="font-body text-body-sm text-on-surface-variant">
                                {formatTimeAgo(report.createdAt)}
                              </span>
                            </div>
                            <h3 className="font-title text-title-md text-on-surface truncate mt-1">
                              {report.user?.fullName || 'Community Scout'} •{' '}
                              {report.location?.coordinates?.[1]?.toFixed(3)}°N
                            </h3>
                            <p className="font-body text-body-sm text-on-surface-variant line-clamp-2">
                              {report.description || 'Elephant sighting reported.'}
                            </p>
                          </div>
                        </div>

                        {report.user?.phone && (
                          <div className="flex items-center justify-between bg-surface-container-low rounded-xl px-space-sm py-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="material-symbols-outlined text-primary text-lg">
                                phone_in_talk
                              </span>
                              <span className="font-mono text-body-sm text-on-surface truncate">
                                {report.user.phone}
                              </span>
                            </div>
                            <a
                              href={`tel:${report.user.phone}`}
                              className="px-3 py-1 rounded-lg bg-primary text-on-primary font-label text-label-sm uppercase shrink-0"
                            >
                              {t.common.call}
                            </a>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-space-xs">
                          <button
                            type="button"
                            onClick={() =>
                              handleVerifyStatus(report._id, 'verified', 'Sighting Verified')
                            }
                            className="h-10 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-md flex items-center justify-center gap-1 active:scale-95 transition-transform"
                          >
                            <span className="material-symbols-outlined text-base">
                              check_circle
                            </span>
                            <span>{t.common.verify}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleVerifyStatus(report._id, 'rejected', 'Sighting Dismissed')
                            }
                            className="h-10 rounded-lg bg-surface-container-high text-on-surface-variant font-label text-label-md flex items-center justify-center gap-1 active:scale-95 transition-transform"
                          >
                            <span className="material-symbols-outlined text-base">close</span>
                            <span>{t.common.dismiss}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleVerifyStatus(
                                report._id,
                                'verified',
                                'Escalated to Active Risk Zone'
                              )
                            }
                            className="h-10 rounded-lg bg-error-container text-on-error-container font-label text-label-md flex items-center justify-center gap-1 active:scale-95 transition-transform"
                          >
                            <span className="material-symbols-outlined text-base">emergency</span>
                            <span>{t.common.escalate}</span>
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* Ranger Feedback Toast */}
      {toast && (
        <div className="fixed bottom-6 left-4 right-4 max-w-md mx-auto bg-inverse-surface text-inverse-on-surface px-space-md py-3 rounded-xl shadow-2xl flex items-center gap-space-sm z-[1000]">
          <span className="material-symbols-outlined text-inverse-primary">info</span>
          <span className="font-body text-body-md">{toast}</span>
        </div>
      )}

      <AiAssistantOverlay hasBottomNav={false} activeAlertCount={mapSightings.length} />
    </div>
  );
}
