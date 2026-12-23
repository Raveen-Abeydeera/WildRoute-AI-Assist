import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const SLIDES = [
  {
    id: 0,
    image: '/Onbaordingscreen1.png',
    pinIcon: 'pets',
    pinBg: 'bg-primary-container text-on-primary-container',
    pingBg: 'bg-primary-container/25',
    pillDot: 'bg-primary-container',
    pillText: 'Corridor B4 • 400m Ahead',
    badgeIcon: 'warning',
    badgeClass: 'bg-primary-container/15 text-primary',
    badgeLabel: 'Live Corridor Intelligence',
    title: 'Real-Time Elephant Sighting Map & Risk Zones',
    description:
      'Spot active elephant herds along your route before you reach them. High-visibility corridor alerts keep every mile predictable.',
  },
  {
    id: 1,
    image: '/Onbaordingscreen2.png',
    pinIcon: 'volume_up',
    pinBg: 'bg-secondary-container text-on-secondary-container',
    pingBg: 'bg-secondary/20',
    pillDot: 'bg-secondary',
    pillText: 'Audio Alert Active',
    badgeIcon: 'directions_car',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
    badgeLabel: 'Zero-Distraction Safety',
    title: 'Hands-Free Drive Mode with Live Proximity Audio Alarms',
    description:
      'Keep your eyes on the road. Automatic voice and chime alerts warn you when approaching an active wildlife crossing zone at dusk or night.',
  },
  {
    id: 2,
    image: '/Onbaordingscreen3.png',
    pinIcon: 'campaign',
    pinBg: 'bg-primary text-on-primary',
    pingBg: 'bg-primary/20',
    pillDot: 'bg-primary',
    pillText: 'Verified Ranger Network',
    badgeIcon: 'shield',
    badgeClass: 'bg-primary-container/15 text-primary',
    badgeLabel: 'Community & Rangers',
    title: 'Community Reporting & Wildlife Ranger Coordination',
    description:
      'Log sightings in one tap to protect fellow drivers and alert nearby wildlife rangers for rapid corridor response.',
  },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slide = SLIDES[currentSlide];
  const slideCopy = t.onboarding.slides[currentSlide];

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      navigate('/signup');
    }
  };

  return (
    <main className="min-h-screen w-full bg-surface text-on-surface font-body pt-safe pb-safe flex flex-col">
      <div className="flex flex-col w-full max-w-lg mx-auto flex-1">
        {/* Top Hero Illustration Container */}
        <div className="relative w-full h-[380px] sm:h-[420px] overflow-hidden shrink-0">
          {SLIDES.map((s, idx) => (
            <div
              key={s.id}
              className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
                idx === currentSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${s.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-surface/60 via-transparent to-surface" />

              {/* Interactive Overlay Pin & Status Pill */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <span className={`absolute w-24 h-24 rounded-full ${s.pingBg} animate-ping`} />
                  {idx === 0 && (
                    <span className="absolute w-16 h-16 rounded-full bg-error-container/40" />
                  )}
                  <div
                    className={`relative z-10 w-12 h-12 rounded-full ${s.pinBg} flex items-center justify-center shadow-xl`}
                  >
                    <span
                      className="material-symbols-outlined text-[24px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {s.pinIcon}
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 px-3 py-1 rounded-full bg-surface-container-highest/90 backdrop-blur-md shadow-md flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${s.pillDot}`} />
                  <span className="font-label text-label-sm uppercase text-on-surface tracking-wider whitespace-nowrap">
                    {t.onboarding.slides[idx].pillText}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Top Bar: Brand Pill & Skip Button */}
          <div className="relative z-20 flex items-center justify-between px-space-md pt-space-md">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container/85 backdrop-blur-md shadow-sm">
              <span
                className="material-symbols-outlined text-primary text-[18px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                explore
              </span>
              <span className="font-label text-label-md uppercase tracking-wider text-on-surface">
                WildRoute
              </span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher compact />
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-3.5 py-1.5 rounded-full bg-surface-container/85 backdrop-blur-md font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors shadow-sm"
              >
                {t.onboarding.skip}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Sheet Card */}
        <div className="relative z-20 -mt-6 flex-1 bg-surface-container-low rounded-t-2xl px-space-lg pt-space-lg pb-space-xl flex flex-col justify-between shadow-xl border-t border-border-subtle/50">
          <div>
            {/* Drag Handle Indicator */}
            <div className="w-9 h-1 rounded-full bg-surface-container-highest mx-auto mb-space-md" />

            {/* Slide Content Container */}
            <div className="min-h-[168px] flex flex-col justify-center">
              <div className={`inline-flex self-start items-center gap-1.5 px-2.5 py-1 rounded-lg ${slide.badgeClass} mb-space-sm`}>
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {slide.badgeIcon}
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider">
                  {slideCopy.badgeLabel}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-space-sm">
                {slideCopy.title}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                {slideCopy.description}
              </p>
            </div>
          </div>

          {/* Pagination Dots & Primary CTA */}
          <div className="mt-space-lg flex flex-col gap-space-md">
            <div
              role="tablist"
              aria-label="Onboarding slides"
              className="flex items-center justify-center gap-2.5"
            >
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-label={`Slide ${idx + 1}`}
                  aria-selected={idx === currentSlide}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    idx === currentSlide
                      ? 'w-7 bg-secondary'
                      : 'w-2.5 bg-surface-container-highest'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full h-12 rounded-xl bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-lg flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all"
            >
              <span>{currentSlide === SLIDES.length - 1 ? t.onboarding.getStarted : t.onboarding.next}</span>
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
              >
                {t.onboarding.alreadyAccount} <span className="text-primary font-bold">{t.onboarding.logIn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
