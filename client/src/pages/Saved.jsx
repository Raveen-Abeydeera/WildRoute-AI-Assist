import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../components/TopHeader';
import BottomNav from '../components/BottomNav';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_WATCHED_ROUTES = [
  {
    id: 'r1',
    name: 'Buttala – Kataragama (B35)',
    meta: '24 km • High-density evening corridor',
    level: 'Critical',
  },
  {
    id: 'r2',
    name: 'Habarana – Minneriya Stretch',
    meta: '18 km • Dusk crossing curfew 6 PM – 9 PM',
    level: 'Moderate',
  },
  {
    id: 'r3',
    name: 'Udawalawe & Lunugamwehera',
    meta: '14 km • Patrol verified corridor',
    level: 'Low',
  },
];

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Saved';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
};

export default function Saved() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('sightings'); // 'sightings' | 'routes'
  const [isPreviewEmpty, setIsPreviewEmpty] = useState(false);

  const [savedSightings, setSavedSightings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]');
    } catch {
      return [];
    }
  });

  const [watchedRoutes, setWatchedRoutes] = useState(() => {
    try {
      const stored = localStorage.getItem('wildroute_watched_routes');
      return stored ? JSON.parse(stored) : DEFAULT_WATCHED_ROUTES;
    } catch {
      return DEFAULT_WATCHED_ROUTES;
    }
  });

  const handleUnsaveSighting = (id) => {
    const next = savedSightings.filter((item) => (item._id || item.id) !== id);
    setSavedSightings(next);
    localStorage.setItem('wildroute_saved_sightings', JSON.stringify(next));
  };

  const handleRemoveRoute = (id) => {
    const next = watchedRoutes.filter((r) => r.id !== id);
    setWatchedRoutes(next);
    localStorage.setItem('wildroute_watched_routes', JSON.stringify(next));
  };

  const totalPins = savedSightings.length + watchedRoutes.length;
  const showEmpty =
    isPreviewEmpty ||
    (activeTab === 'sightings' && savedSightings.length === 0) ||
    (activeTab === 'routes' && watchedRoutes.length === 0);

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.saved} variant="tab" />

      <main className="flex flex-col relative w-full pt-16 pb-24 bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin gap-space-md py-space-md">
          {/* Active Pins Header & Empty Preview Toggle */}
          <div className="flex items-center justify-between pt-space-xs">
            <div className="flex items-center gap-space-sm">
              <span
                className="material-symbols-outlined text-primary text-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                bookmark
              </span>
              <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">
                {totalPins} {t.saved.activePins}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsPreviewEmpty((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors shadow-sm ${
                isPreviewEmpty
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              <span className="font-label text-label-sm uppercase">
                {isPreviewEmpty ? t.saved.showPins : t.saved.previewEmpty}
              </span>
            </button>
          </div>

          {/* Segmented Tab Control */}
          <div
            role="tablist"
            className="p-1 rounded-xl bg-surface-container-low grid grid-cols-2 gap-1 shadow-sm border border-border-subtle/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sightings'}
              onClick={() => {
                setActiveTab('sightings');
                setIsPreviewEmpty(false);
              }}
              className={`py-2.5 px-3 rounded-lg font-label text-label-lg text-center transition-all ${
                activeTab === 'sightings'
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.saved.savedSightings} ({savedSightings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'routes'}
              onClick={() => {
                setActiveTab('routes');
                setIsPreviewEmpty(false);
              }}
              className={`py-2.5 px-3 rounded-lg font-label text-label-lg text-center transition-all ${
                activeTab === 'routes'
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.saved.watchedRoutes} ({watchedRoutes.length})
            </button>
          </div>

          {/* Empty State */}
          {showEmpty ? (
            <div className="flex flex-col items-center justify-center text-center p-space-xl rounded-2xl bg-surface-container-low border border-border-subtle/70 shadow-md gap-space-md mt-space-sm">
              <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center text-primary shadow-sm">
                <span className="material-symbols-outlined text-4xl">bookmark_border</span>
              </div>
              <div className="flex flex-col gap-1 max-w-xs">
                <h3 className="font-headline text-headline-md text-on-surface">
                  {activeTab === 'sightings' ? t.saved.noSightingsTitle : t.saved.noRoutesTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {t.saved.emptyDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-container text-on-primary-container font-label text-label-lg shadow-md hover:bg-primary-hover transition-colors"
              >
                <span className="material-symbols-outlined text-lg">explore</span>
                <span>{t.saved.exploreCorridors}</span>
              </button>
            </div>
          ) : activeTab === 'sightings' ? (
            /* Saved Sightings Panel */
            <div className="flex flex-col gap-space-md">
              {savedSightings.map((item) => {
                const isVerified = item.status === 'verified';
                const id = item._id || item.id;
                return (
                  <article
                    key={id}
                    onClick={() => navigate(`/sighting/${id}`)}
                    className="relative flex items-center gap-space-md p-space-md rounded-2xl bg-surface-container shadow-md border border-border-subtle/60 overflow-hidden transition-all cursor-pointer hover:bg-surface-container-high"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        isVerified ? 'bg-error' : 'bg-primary-container'
                      }`}
                    />
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-surface-container-high"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-3xl"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          pets
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col flex-1 min-w-0 gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded font-label text-label-sm uppercase tracking-wider ${
                            isVerified
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-primary-container text-on-primary-container'
                          }`}
                        >
                          {isVerified ? 'Critical' : 'Moderate'}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {formatTimeAgo(item.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-headline text-headline-sm text-on-surface truncate">
                        {item.title || 'Saved Elephant Sighting'}
                      </h3>
                      <div className="flex items-center gap-1 text-on-surface-variant">
                        <span className="material-symbols-outlined text-sm text-primary">
                          location_on
                        </span>
                        <span className="font-mono text-body-sm truncate">
                          {item.locationText || 'Wildlife Corridor'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Unsave sighting"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnsaveSighting(id);
                      }}
                      className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-high text-primary hover:bg-surface-container-highest transition-colors shrink-0"
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        bookmark
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Watched Routes Panel */
            <div className="flex flex-col gap-space-md">
              {watchedRoutes.map((route) => {
                const isCritical = route.level === 'Critical';
                const isModerate = route.level === 'Moderate';
                return (
                  <article
                    key={route.id}
                    onClick={() => navigate('/drive')}
                    className="relative flex items-center justify-between gap-space-md p-space-md rounded-2xl bg-surface-container shadow-md border border-border-subtle/60 overflow-hidden cursor-pointer hover:bg-surface-container-high transition-colors"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        isCritical
                          ? 'bg-error'
                          : isModerate
                            ? 'bg-primary-container'
                            : 'bg-secondary-container'
                      }`}
                    />
                    <div className="flex items-center gap-space-md min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isCritical
                            ? 'bg-error-container text-on-error-container'
                            : isModerate
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined">
                          {isCritical ? 'route' : isModerate ? 'warning' : 'verified_user'}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0 gap-0.5">
                        <span className="font-headline text-headline-sm text-on-surface truncate">
                          {route.name}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant truncate">
                          {route.meta}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded font-label text-label-sm uppercase ${
                          isCritical
                            ? 'bg-error-container text-on-error-container'
                            : isModerate
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {route.level}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove watched route"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveRoute(route.id);
                        }}
                        className="w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
      <AiAssistantOverlay hasBottomNav={true} />
    </div>
  );
}
