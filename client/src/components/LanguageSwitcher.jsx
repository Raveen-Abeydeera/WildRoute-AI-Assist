import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ compact = true }) {
  const { lang, setLang, languages } = useLanguage();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const current = languages.find((l) => l.code === lang) || languages[0];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Change language"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-border-subtle/80 text-on-surface shadow-xs transition-colors ${
          compact ? 'h-8 px-2.5' : 'h-10 px-3.5'
        }`}
      >
        <span className="material-symbols-outlined text-primary text-[16px]">language</span>
        <span className="font-label text-label-sm font-semibold">
          {compact ? current.short : current.label}
        </span>
        <span className="material-symbols-outlined text-on-surface-variant text-[15px]">
          expand_more
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-44 rounded-xl bg-surface-container-lowest border border-border shadow-xl py-1 z-[1300]"
        >
          {languages.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitem"
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-primary-container/15 text-primary font-semibold'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="font-body text-body-sm">{item.fullLabel}</span>
                {active && (
                  <span className="material-symbols-outlined text-primary text-[16px]">check</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
