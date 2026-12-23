import { useState } from 'react';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';

const CAPABILITIES = [
  {
    icon: 'radar',
    iconClass: 'bg-primary-container/15 text-primary',
    title: 'Live Corridor Alerts',
    desc: 'Instant proximity warnings when elephants are detected within 2 km of your active route.',
  },
  {
    icon: 'add_location_alt',
    iconClass: 'bg-secondary-container text-on-secondary-container',
    title: 'One-Tap Sighting Log',
    desc: 'Report herd size, direction, and road obstructions in seconds with gloved-hand precision.',
  },
  {
    icon: 'support_agent',
    iconClass: 'bg-primary-container/15 text-primary',
    title: 'Ranger Dispatch Sync',
    desc: 'Verified sightings route directly to regional wildlife units for rapid patrol deployment.',
  },
  {
    icon: 'offline_bolt',
    iconClass: 'bg-secondary-container text-on-secondary-container',
    title: 'Offline-First PWA',
    desc: 'Cached corridor maps and queued sighting uploads keep working in zero-signal forest zones.',
  },
];

export default function About() {
  const [copied, setCopied] = useState(false);

  const handleCopyHotline = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('1992').catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title="About" variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin pb-space-xl gap-space-lg">
          {/* Brand Identity & Version Badge */}
          <section className="flex flex-col items-center text-center pt-space-lg pb-space-xs">
            <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-surface-container shadow-xl mb-space-md border border-border-subtle/70">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-secondary/15 pointer-events-none" />
              <img
                src="/pwa-192x192.png"
                alt="WildRoute Logo"
                className="w-16 h-16 object-contain rounded-xl relative z-10"
              />
            </div>
            <h2 className="font-headline text-headline-md uppercase tracking-wide text-on-surface">
              WildRoute
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-space-xs">
              Wildlife Corridor &amp; Driver Safety Network
            </p>
            <div className="mt-space-sm inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container-high text-primary">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="font-mono text-label-sm uppercase tracking-wider">v2.4.0 PWA</span>
            </div>
          </section>

          {/* Mission Statement Card */}
          <section className="relative overflow-hidden rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-container" />
            <div className="pl-space-sm">
              <div className="flex items-center gap-space-xs mb-space-xs">
                <span
                  className="material-symbols-outlined text-primary text-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  shield_with_heart
                </span>
                <span className="font-label text-label-md uppercase tracking-wider text-primary">
                  Our Mission
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface leading-relaxed">
                WildRoute reduces human–elephant road conflicts across high-risk wildlife corridors
                through real-time community intelligence and rapid ranger coordination—protecting
                both travelers and endangered herds.
              </p>
            </div>
          </section>

          {/* Key Features List */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between px-space-xs">
              <h3 className="font-headline text-headline-sm uppercase tracking-wide text-on-surface">
                Key Capabilities
              </h3>
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                4 Active Modules
              </span>
            </div>
            <div className="flex flex-col gap-space-sm">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.title}
                  className="flex items-start gap-space-md rounded-2xl bg-surface-container p-space-md shadow-sm border border-border-subtle/60"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cap.iconClass}`}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {cap.icon}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">{cap.title}</span>
                    <p className="font-body text-body-sm text-on-surface-variant mt-space-xs">
                      {cap.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Emergency Wildlife Hotline Card */}
          <section className="relative overflow-hidden rounded-2xl bg-error-container p-space-md shadow-xl">
            <div className="flex items-center justify-between mb-space-sm gap-2">
              <div className="flex items-center gap-space-xs">
                <span
                  className="material-symbols-outlined text-on-error-container"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  emergency
                </span>
                <span className="font-label text-label-md uppercase tracking-wider text-on-error-container">
                  Emergency Wildlife Hotline
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                24/7 Active
              </span>
            </div>

            <p className="font-body text-body-sm text-on-error-container/90 mb-space-md">
              Encountered an aggressive herd, injured elephant, or blocked highway? Contact Regional
              Ranger Dispatch immediately.
            </p>

            <div className="flex items-center gap-space-sm">
              <a
                href="tel:1992"
                className="flex-1 h-12 rounded-xl bg-primary-container hover:bg-primary-hover text-on-primary-container flex items-center justify-center gap-space-xs font-label text-label-lg uppercase tracking-wide shadow-md active:scale-95 transition-all"
              >
                <span
                  className="material-symbols-outlined text-xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  call
                </span>
                <span>Call 1992</span>
              </a>
              <button
                type="button"
                aria-label="Copy Hotline Number"
                onClick={handleCopyHotline}
                className="h-12 px-space-md rounded-xl bg-surface-container-highest text-on-surface flex items-center justify-center gap-space-xs font-label text-label-md active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-lg">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </section>

          {/* Footer Note */}
          <div className="text-center space-y-1 pt-space-xs">
            <p className="font-body text-body-sm text-on-surface-variant">
              Support:{' '}
              <a
                href="mailto:wildroute.2026@gmail.com"
                className="text-primary font-label font-semibold hover:underline"
              >
                wildroute.2026@gmail.com
              </a>
            </p>
            <p className="font-body text-body-sm text-on-surface-variant/80">
              Built for conservation &amp; road safety • Open Corridor Data
            </p>
          </div>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
