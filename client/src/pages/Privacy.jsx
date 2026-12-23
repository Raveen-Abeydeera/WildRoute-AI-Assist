import { useState } from 'react';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';

export default function Privacy() {
  const [anonTelemetry, setAnonTelemetry] = useState(true);
  const [stripLocation, setStripLocation] = useState(false);
  const [exportRequested, setExportRequested] = useState(false);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title="Privacy Policy" variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin py-space-md pb-space-xl gap-space-md">
          {/* Meta Card */}
          <div className="bg-surface-container rounded-2xl p-space-md shadow-md border border-border-subtle/60 flex flex-col gap-space-sm">
            <div className="flex items-center justify-between gap-space-sm flex-wrap">
              <span className="inline-flex items-center gap-space-xs bg-secondary-container text-on-secondary-container px-space-sm py-space-xs rounded-lg font-label text-label-sm uppercase tracking-wider">
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified_user
                </span>
                Last Updated: March 2026
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant">
                v2.4 • Corridor Safe
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface">
              WildRoute is built to protect both drivers and wildlife. We collect only the minimum
              telemetry needed to keep corridors safe—and we never sell your personal location
              history.
            </p>
            <div className="flex flex-wrap gap-space-xs pt-space-xs">
              {[
                { id: 'gps-telemetry', label: 'GPS & Telemetry' },
                { id: 'sighting-photos', label: 'Photos & Metadata' },
                { id: 'ranger-sharing', label: 'Ranger Sharing' },
                { id: 'privacy-controls', label: 'Your Controls' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => scrollToSection(pill.id)}
                  className="bg-surface-container-high text-on-surface hover:bg-primary hover:text-on-primary transition-colors px-space-sm py-space-xs rounded-lg font-label text-label-sm"
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 1: GPS & Telemetry */}
          <section
            id="gps-telemetry"
            className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-sm"
          >
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  satellite_alt
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-tight">
                  GPS Location Data &amp; Corridor Telemetry
                </h2>
                <p className="font-label text-label-sm text-primary uppercase">
                  Real-Time Hazard Routing
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              When Drive Mode is active, WildRoute processes your device&rsquo;s GPS coordinates,
              heading, and speed locally to calculate proximity to active elephant corridors and
              recent sightings.
            </p>
            <div className="bg-surface-container-low rounded-xl p-space-sm flex flex-col gap-space-xs border border-border-subtle/50">
              <div className="flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">
                  check_circle
                </span>
                <p className="font-body text-body-sm text-on-surface">
                  <strong>Ephemeral Route Buffers:</strong> Live coordinates are discarded from
                  active memory as soon as you exit a corridor zone.
                </p>
              </div>
              <div className="flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">
                  check_circle
                </span>
                <p className="font-body text-body-sm text-on-surface">
                  <strong>Anonymized Heatmaps:</strong> Aggregated traffic speed helps rangers
                  identify high-risk dusk crossings without identifying individual vehicles.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Photos & Metadata */}
          <section
            id="sighting-photos"
            className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-sm"
          >
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  photo_camera
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-tight">
                  Sighting Photos &amp; Metadata
                </h2>
                <p className="font-label text-label-sm text-primary uppercase">
                  Anti-Poaching EXIF Scrubbing
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Submitting a sighting photo helps verify herd size and direction. Before any image is
              stored or displayed, WildRoute automatically strips sensitive camera EXIF data.
            </p>
            <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-between gap-space-sm border border-border-subtle/50">
              <div className="flex items-center gap-space-sm min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  shield_lock
                </span>
                <span className="font-body text-body-sm text-on-surface truncate">
                  Public pins are fuzzed to 500m radius
                </span>
              </div>
              <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded font-label text-label-sm shrink-0">
                ACTIVE
              </span>
            </div>
          </section>

          {/* Section 3: Ranger Verification & Data Sharing */}
          <section
            id="ranger-sharing"
            className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-sm"
          >
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  park
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-tight">
                  Ranger Verification &amp; Data Sharing
                </h2>
                <p className="font-label text-label-sm text-primary uppercase">
                  Conservation Partners Only
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Verified wildlife rangers and accredited conservation authorities receive exact
              sighting timestamps and corridor coordinates to deploy rapid-response teams and
              prevent human-elephant conflict.
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              We never sell, rent, or trade your personal profile, phone number, or trip logs with
              third-party advertisers or data brokers.
            </p>
          </section>

          {/* Section 4: User Privacy Controls */}
          <section
            id="privacy-controls"
            className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-sm"
          >
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  tune
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-sm text-on-surface uppercase tracking-tight">
                  User Privacy Controls
                </h2>
                <p className="font-label text-label-sm text-primary uppercase">
                  Manage Your Preferences
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              You stay in control of what WildRoute remembers. Adjust your corridor telemetry
              preferences below at any time.
            </p>

            <div className="flex flex-col gap-space-xs">
              <button
                type="button"
                aria-pressed={anonTelemetry}
                onClick={() => setAnonTelemetry((prev) => !prev)}
                className="w-full bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl p-space-sm flex items-center justify-between gap-space-sm text-left"
              >
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-surface">
                    Anonymous Corridor Telemetry
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Share speed &amp; hazard alerts without profile ID
                  </p>
                </div>
                <div
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-all shrink-0 ${
                    anonTelemetry ? 'bg-primary justify-end' : 'bg-surface-container-highest justify-start'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full shadow-sm ${
                      anonTelemetry ? 'bg-on-primary' : 'bg-on-surface-variant'
                    }`}
                  />
                </div>
              </button>

              <button
                type="button"
                aria-pressed={stripLocation}
                onClick={() => setStripLocation((prev) => !prev)}
                className="w-full bg-surface-container-low hover:bg-surface-container-high transition-colors rounded-xl p-space-sm flex items-center justify-between gap-space-sm text-left"
              >
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-surface">
                    Strip Photo Location on Upload
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Only share approximate corridor zone
                  </p>
                </div>
                <div
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-all shrink-0 ${
                    stripLocation ? 'bg-primary justify-end' : 'bg-surface-container-highest justify-start'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full shadow-sm ${
                      stripLocation ? 'bg-on-primary' : 'bg-on-surface-variant'
                    }`}
                  />
                </div>
              </button>
            </div>

            <div className="pt-space-xs flex flex-col gap-space-xs">
              <button
                type="button"
                onClick={() => setExportRequested(true)}
                className="w-full h-12 bg-primary hover:bg-primary-hover text-on-primary rounded-xl font-label text-label-lg uppercase tracking-wide flex items-center justify-center gap-space-xs shadow-sm active:scale-[0.99] transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">download</span>
                Request My Data Summary
              </button>
              {exportRequested && (
                <p className="font-body text-body-sm text-secondary text-center pt-space-xs">
                  Data summary request queued. You will receive a secure link within 24 hours.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
