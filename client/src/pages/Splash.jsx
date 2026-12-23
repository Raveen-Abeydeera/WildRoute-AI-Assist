import { useEffect, useState } from 'react';

const SPLASH_STEPS = [
  { pct: 28, text: 'Initializing GPS...' },
  { pct: 56, text: 'Syncing Elephant Corridors...' },
  { pct: 84, text: 'Loading Ranger Alerts...' },
  { pct: 100, text: 'Ready for Departure' },
];

export default function Splash() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIdx((prev) => (prev < SPLASH_STEPS.length - 1 ? prev + 1 : prev));
    }, 480);

    return () => clearInterval(interval);
  }, []);

  const currentStep = SPLASH_STEPS[stepIdx];

  return (
    <main className="relative flex min-h-screen w-full flex-col bg-primary-container text-secondary-fixed overflow-hidden font-body pt-safe pb-safe">
      {/* Subtle Topographic Contour Lines Background */}
      <svg
        className="absolute inset-0 w-full h-full text-secondary-container opacity-25 pointer-events-none"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 400 800"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M-40 120C40 80 120 160 210 110C300 60 360 130 440 90" stroke="currentColor" strokeWidth="1.2" />
        <path d="M-40 160C50 115 135 200 225 145C315 90 375 170 440 130" stroke="currentColor" strokeWidth="1" />
        <path d="M-40 205C65 155 150 245 240 185C330 125 390 210 440 175" stroke="currentColor" strokeWidth="0.8" />
        <path d="M-40 520C30 470 110 550 195 505C280 460 350 540 440 495" stroke="currentColor" strokeWidth="1.2" />
        <path d="M-40 565C45 510 130 595 215 545C300 495 365 585 440 540" stroke="currentColor" strokeWidth="1" />
        <path d="M-40 610C60 555 150 640 235 585C320 530 385 625 440 585" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="200" cy="360" r="110" stroke="currentColor" strokeDasharray="4 6" strokeWidth="0.8" />
        <circle cx="200" cy="360" r="155" stroke="currentColor" strokeWidth="0.6" />
        <circle cx="200" cy="360" r="205" stroke="currentColor" strokeDasharray="2 8" strokeWidth="0.5" />
      </svg>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-space-lg py-space-xl w-full max-w-md mx-auto">
        {/* Top Status Pill */}
        <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md px-space-md py-1.5 rounded-full shadow-sm">
          <span className="w-2 h-2 rounded-full bg-tertiary-container animate-ping" />
          <span className="font-label text-label-sm uppercase text-white tracking-widest">
            Corridor Network Live
          </span>
        </div>

        {/* Center Brand Lockup */}
        <div className="flex flex-col items-center text-center my-auto py-space-xl">
          <div className="relative flex items-center justify-center mb-space-lg">
            <div className="absolute w-36 h-36 rounded-full bg-secondary-container/30 animate-pulse" />
            <div className="relative w-28 h-28 rounded-2xl bg-white/95 p-1.5 shadow-xl flex items-center justify-center overflow-hidden">
              <img
                src="/pwa-192x192.png"
                alt="WildRoute Logo"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
          </div>

          <h1 className="font-display text-display-lg-mobile text-white tracking-tight uppercase">
            Wild<span className="text-tertiary-container">Route</span>
          </h1>
          <p className="font-label text-label-lg text-white/90 mt-space-xs tracking-wide">
            Safe Roads. Safe Wildlife.
          </p>
        </div>

        {/* Bottom Animated Loading Indicator */}
        <div className="w-full max-w-xs flex flex-col items-center gap-space-sm">
          <div className="w-full h-1.5 bg-white/25 rounded-full overflow-hidden">
            <div
              className="h-full bg-tertiary-container rounded-full transition-all duration-300 ease-out"
              style={{ width: `${currentStep.pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-sm uppercase text-white/90 tracking-wider">
              {currentStep.text}
            </span>
            <span className="font-mono text-label-sm text-white font-semibold">
              {currentStep.pct}%
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
