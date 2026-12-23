import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { useLanguage } from '../context/LanguageContext';

export default function Success() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { state } = useLocation();
  const [checkDrawn, setCheckDrawn] = useState(false);

  const reportSummary = {
    locationStatus: state?.locationStatus || 'Active Wildlife Corridor',
    count: state?.count || 3,
    herdType: state?.herdType || 'Elephant Herd',
    timestamp: state?.timestamp || 'Just now',
  };

  useEffect(() => {
    const drawTimer = setTimeout(() => setCheckDrawn(true), 120);
    return () => clearTimeout(drawTimer);
  }, []);

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.reportSuccess} variant="stack" onBack={() => navigate('/dashboard')} />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-lg mx-auto px-margin py-space-lg gap-space-lg flex-1 justify-center">
          {/* Celebratory Hero */}
          <div className="relative flex flex-col items-center text-center pt-space-md pb-space-sm">
            <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-secondary-container/30 shadow-xl mb-space-md">
              <div className="absolute inset-0 rounded-full bg-secondary-container/25 animate-ping" />
              <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container shadow-md">
                <svg
                  className="w-9 h-9"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    className="transition-all duration-700 ease-out"
                    strokeDasharray="28"
                    strokeDashoffset={checkDrawn ? '0' : '28'}
                  />
                </svg>
              </div>
            </div>

            <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase tracking-wider mb-space-sm">
              <span className="w-2 h-2 rounded-full bg-on-secondary-container animate-pulse" />
              {t.success.badge}
            </span>

            <h2 className="font-display text-display-lg-mobile text-on-surface tracking-tight">
              {t.success.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-space-xs max-w-xs">
              {t.success.subtitle}
            </p>
          </div>

          {/* Submitted Sighting Summary Card */}
          <div className="flex flex-col w-full bg-surface-container rounded-2xl overflow-hidden shadow-xl border border-border-subtle/70">
            <div className="relative w-full h-28 bg-gradient-to-br from-primary-container via-secondary-container to-primary flex items-end p-space-md">
              <div className="w-full flex items-center justify-between">
                <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label text-label-sm uppercase shadow-sm">
                  <span
                    className="material-symbols-outlined text-base"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  {t.success.gpsVerified}
                </span>
                <span className="font-label text-label-sm text-on-surface bg-surface-container-lowest/90 backdrop-blur-md px-space-sm py-space-xs rounded-lg shadow-sm">
                  {reportSummary.timestamp}
                </span>
              </div>
            </div>

            <div className="flex flex-col p-space-md gap-space-md">
              <div className="flex items-start gap-space-sm">
                <div className="w-10 h-10 rounded-xl bg-primary-container/15 text-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    location_on
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    {t.success.location}
                  </span>
                  <span className="font-mono text-body-md text-on-surface truncate">
                    {reportSummary.locationStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div className="flex items-center gap-space-sm bg-surface-container-high rounded-xl p-space-sm">
                  <div className="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      pets
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.success.herdCount}
                    </span>
                    <span className="font-title text-title-md text-on-surface truncate">
                      {reportSummary.count} Elephant{reportSummary.count > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-space-sm bg-surface-container-high rounded-xl p-space-sm">
                  <div className="w-9 h-9 rounded-lg bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      stars
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {t.success.reward}
                    </span>
                    <span className="font-title text-title-md text-on-surface truncate">
                      {t.success.points}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-space-sm pt-space-xs">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full h-12 rounded-xl bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-lg active:scale-95 transition-all"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                map
              </span>
              {t.success.backToMap}
            </button>
            <button
              type="button"
              onClick={() => navigate('/alerts')}
              className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-sm active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined">receipt_long</span>
              {t.success.viewLiveAlerts}
            </button>
          </div>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
