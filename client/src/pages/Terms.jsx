import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { useLanguage } from '../context/LanguageContext';

const CLAUSES = [
  {
    id: 'clause-1',
    title: '1. License & Permitted Use',
    body: 'WildRoute grants you a personal, non-transferable, revocable license to use the application for non-commercial navigation and wildlife conservation reporting. Automated scraping of sighting coordinates or corridor risk data is strictly prohibited.',
  },
  {
    id: 'clause-2',
    title: '2. Location Data & Privacy',
    body: 'Drive Mode uses foreground GPS to deliver timely proximity warnings. Sighting locations you submit are anonymized and shared with the WildRoute community and partnered wildlife ranger units to improve corridor safety.',
  },
  {
    id: 'clause-3',
    title: '3. Service Availability & Liability',
    body: 'Remote wildlife corridors may experience intermittent cellular coverage. While offline caching is supported for active routes, WildRoute is provided “as is” without warranties of uninterrupted real-time connectivity.',
  },
];

export default function Terms() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [openClause, setOpenClause] = useState('clause-1');

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.terms} variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin pb-space-xl">
          {/* Document Meta Header */}
          <section className="pt-space-md pb-space-lg flex flex-col gap-space-sm">
            <div className="flex items-center justify-between gap-space-sm flex-wrap">
              <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-lg bg-primary-container text-on-primary-container font-label text-label-sm uppercase tracking-wider shadow-sm">
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified_user
                </span>
                {t.terms.updated}
              </span>
              <span className="inline-flex items-center gap-space-xs text-on-surface-variant font-label text-label-sm">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                4 min read
              </span>
            </div>

            <p className="font-body text-body-md text-on-surface-variant mt-space-xs">
              Welcome to <span className="text-primary font-label text-label-lg">WildRoute</span>.
              By accessing our real-time wildlife corridor maps, sighting logs, and ranger
              analytics, you agree to these terms designed to keep both drivers and wildlife safe.
            </p>

            {/* Quick Jump Pills */}
            <nav
              aria-label="Document Sections"
              className="flex items-center gap-space-sm overflow-x-auto no-scrollbar pt-space-xs"
            >
              <button
                type="button"
                onClick={() => scrollToSection('safe-driving')}
                className="shrink-0 px-space-md py-space-sm rounded-full bg-error-container text-on-error-container font-label text-label-md flex items-center gap-space-xs shadow-sm active:scale-95 transition-transform"
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  warning
                </span>
                Safe Driving
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('community-guidelines')}
                className="shrink-0 px-space-md py-space-sm rounded-full bg-surface-container-high text-on-surface font-label text-label-md flex items-center gap-space-xs shadow-sm active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[16px]">groups</span>
                Community
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('service-terms')}
                className="shrink-0 px-space-md py-space-sm rounded-full bg-surface-container-high text-on-surface font-label text-label-md flex items-center gap-space-xs shadow-sm active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[16px]">gavel</span>
                Service Terms
              </button>
            </nav>
          </section>

          {/* 1. Highlighted Safe Driving Disclaimer */}
          <section id="safe-driving" className="mb-space-lg">
            <div className="rounded-2xl bg-error-container text-on-error-container p-space-md shadow-xl relative overflow-hidden">
              <div className="flex items-start gap-space-md">
                <div className="w-11 h-11 rounded-xl bg-on-error-container/15 flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[26px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    directions_car
                  </span>
                </div>
                <div className="flex flex-col gap-space-xs min-w-0">
                  <span className="font-label text-label-sm uppercase tracking-wider opacity-90">
                    {t.terms.noticeBadge}
                  </span>
                  <h2 className="font-headline text-headline-sm uppercase tracking-tight">
                    {t.terms.disclaimerTitle}
                  </h2>
                  <p className="font-body text-body-md font-semibold leading-snug mt-space-xs">
                    {t.terms.disclaimerBold}
                  </p>
                </div>
              </div>
              <div className="mt-space-md bg-white/30 dark:bg-black/20 rounded-xl p-space-sm">
                <p className="font-body text-body-sm opacity-95">
                  WildRoute provides crowd-sourced and ranger-verified proximity alerts as a
                  supplementary aid only. Road conditions, visibility, and wildlife behavior can
                  change instantaneously. You remain solely responsible for maintaining safe speeds
                  and obeying all local traffic laws.
                </p>
              </div>
            </div>
          </section>

          {/* 2. Community Reporting Guidelines */}
          <section id="community-guidelines" className="mb-space-lg flex flex-col gap-space-md">
            <h2 className="font-headline text-headline-md uppercase tracking-tight text-on-surface flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary">campaign</span>
              {t.terms.guidelinesTitle}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Accurate, respectful reporting protects both travelers and endangered elephant herds.
              Every sighting logged contributes to live corridor safety.
            </p>
            <div className="flex flex-col gap-space-sm">
              <div className="rounded-2xl bg-surface-container p-space-md shadow-sm border border-border-subtle/60 flex items-start gap-space-md">
                <div className="w-10 h-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">visibility</span>
                </div>
                <div className="flex flex-col gap-space-xs min-w-0">
                  <h3 className="font-title text-title-md text-on-surface">
                    Report Only Direct Sightings
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Log sightings only when you or a passenger have personally observed wildlife.
                    Note herd size and movement direction when safe to do so from a parked vehicle.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container p-space-md shadow-sm border border-border-subtle/60 flex items-start gap-space-md">
                <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">social_distance</span>
                </div>
                <div className="flex flex-col gap-space-xs min-w-0">
                  <h3 className="font-title text-title-md text-on-surface">
                    Maintain Safe Wildlife Distance
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Never approach, block, or flash headlights at elephants to capture a photo or
                    log a report. Keep at least 50 meters clear and yield the right of way.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container p-space-md shadow-sm border border-border-subtle/60 flex items-start gap-space-md">
                <div className="w-10 h-10 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">fact_check</span>
                </div>
                <div className="flex flex-col gap-space-xs min-w-0">
                  <h3 className="font-title text-title-md text-on-surface">
                    Zero Tolerance for False Alerts
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Submitting fabricated hazards or spam degrades corridor trust and diverts ranger
                    resources. Repeated false reports will result in immediate account suspension.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Service Terms Accordion */}
          <section id="service-terms" className="mb-space-lg flex flex-col gap-space-md">
            <h2 className="font-headline text-headline-md uppercase tracking-tight text-on-surface flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary">gavel</span>
              {t.terms.serviceTermsTitle}
            </h2>
            <div className="flex flex-col gap-space-sm">
              {CLAUSES.map((clause) => {
                const isOpen = openClause === clause.id;
                return (
                  <div
                    key={clause.id}
                    className="rounded-2xl bg-surface-container-low shadow-sm border border-border-subtle/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenClause(isOpen ? null : clause.id)}
                      className="w-full p-space-md flex items-center justify-between text-left bg-surface-container hover:bg-surface-container-high transition-colors"
                    >
                      <span className="font-title text-title-md text-on-surface">
                        {clause.title}
                      </span>
                      <span
                        className={`material-symbols-outlined transition-transform duration-200 ${
                          isOpen ? 'text-primary rotate-180' : 'text-on-surface-variant'
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                    {isOpen && (
                      <div className="p-space-md pt-space-sm">
                        <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">
                          {clause.body}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Footer Action */}
          <section className="rounded-2xl bg-surface-container-high p-space-md shadow-md border border-border-subtle/60 flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-secondary">support_agent</span>
              <span className="font-title text-title-md text-on-surface">
                Questions about these terms?
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Reach our conservation &amp; legal team at{' '}
              <a
                href="mailto:wildroute.2026@gmail.com"
                className="text-primary font-label text-label-md hover:underline"
              >
                wildroute.2026@gmail.com
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-space-xs w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg uppercase tracking-wide flex items-center justify-center gap-space-xs shadow-md active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              {t.terms.acknowledgeReturn}
            </button>
          </section>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
