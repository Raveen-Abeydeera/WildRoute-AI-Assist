import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const computeTimeLeft = (createdAt) => {
  if (!createdAt) return '00:00:00';
  const expiresAt = new Date(new Date(createdAt).getTime() + 4 * 60 * 60 * 1000);
  const difference = expiresAt - new Date();
  if (difference <= 0) return 'EXPIRED';
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / 1000 / 60) % 60);
  const seconds = Math.floor((difference / 1000) % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
};

export default function SightingSheet({ sighting, onClose }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(sighting?.createdAt));

  useEffect(() => {
    if (!sighting?.createdAt) return;
    const timer = setInterval(() => setTimeLeft(computeTimeLeft(sighting.createdAt)), 1000);
    return () => clearInterval(timer);
  }, [sighting]);

  if (!sighting) return null;

  const isVerified = sighting.status === 'verified';

  return (
    <div className="fixed inset-x-0 bottom-0 z-[1000] flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-surface-container/95 backdrop-blur-xl border-t border-border rounded-t-2xl shadow-2xl p-space-md pb-space-lg">
        <button
          type="button"
          aria-label="Close sighting sheet"
          onClick={onClose}
          className="w-full flex justify-center pb-space-sm"
        >
          <span className="h-1 w-10 rounded-full bg-outline-variant" />
        </button>

        <div className="flex items-start gap-space-md mb-space-md">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-high shrink-0 shadow-sm">
            {sighting.imageUrl ? (
              <img src={sighting.imageUrl} alt="Sighting" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary">
                <span
                  className="material-symbols-outlined text-3xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  pets
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className={`px-2 py-0.5 rounded font-label text-label-sm uppercase ${
                  isVerified
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-primary-container text-on-primary-container'
                }`}
              >
                {isVerified ? t.common.verified : t.common.unverified}
              </span>
              <span className="font-mono text-label-sm text-primary">{timeLeft}</span>
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface truncate">
              Elephant Sighting
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
              {sighting.description || 'Active wildlife movement reported along corridor.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-space-sm">
          <button
            type="button"
            onClick={() => navigate(`/sighting/${sighting._id}`)}
            className="h-12 bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-lg rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <span>{t.common.viewFullDetails}</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-12 bg-surface-container-highest text-on-surface font-label text-label-lg rounded-xl transition-all active:scale-95"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
}
