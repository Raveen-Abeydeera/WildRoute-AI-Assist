import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const isActive = (path) => location.pathname === path;

  const tabClass = (path) =>
    `flex flex-col items-center justify-center gap-1 min-w-[48px] min-h-[44px] px-space-sm transition-colors ${
      isActive(path)
        ? 'text-primary font-bold'
        : 'text-on-surface-variant hover:text-on-surface'
    }`;

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface-container-low/95 backdrop-blur-xl border-t border-border-subtle shadow-[0_-4px_24px_rgba(24,28,27,0.12)]"
    >
      <div className="max-w-2xl mx-auto flex justify-around items-center h-20 px-space-sm relative">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          aria-current={isActive('/dashboard') ? 'page' : undefined}
          className={tabClass('/dashboard')}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: isActive('/dashboard') ? "'FILL' 1" : "'FILL' 0" }}
          >
            explore
          </span>
          <span className="font-label text-label-sm">{t.nav.explore}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/alerts')}
          aria-current={isActive('/alerts') ? 'page' : undefined}
          className={tabClass('/alerts')}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: isActive('/alerts') ? "'FILL' 1" : "'FILL' 0" }}
          >
            notifications_active
          </span>
          <span className="font-label text-label-sm">{t.nav.alerts}</span>
        </button>

        <button
          type="button"
          aria-label={t.nav.reportSighting}
          onClick={() => navigate('/report')}
          className="flex items-center justify-center w-14 h-14 -mt-6 rounded-full bg-primary-container text-on-primary-container shadow-[0_6px_20px_rgba(28,103,88,0.45)] hover:bg-primary-hover transition-transform active:scale-95 border-4 border-surface"
        >
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            add_alert
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/saved')}
          aria-current={isActive('/saved') ? 'page' : undefined}
          className={tabClass('/saved')}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: isActive('/saved') ? "'FILL' 1" : "'FILL' 0" }}
          >
            bookmark
          </span>
          <span className="font-label text-label-sm">{t.nav.saved}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          aria-current={isActive('/profile') ? 'page' : undefined}
          className={tabClass('/profile')}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: isActive('/profile') ? "'FILL' 1" : "'FILL' 0" }}
          >
            person
          </span>
          <span className="font-label text-label-sm">{t.nav.profile}</span>
        </button>
      </div>
    </nav>
  );
}
