import React from 'react';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';

export default function TopHeader({
  title,
  variant = 'tab', // 'tab' | 'stack'
  onBack,
  rightAction,
}) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  let profileImg = null;
  let initials = 'W';
  try {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      profileImg = storedUser.profileImage || null;
      const fullName = storedUser.fullName || storedUser.name || '';
      if (fullName.trim()) {
        initials = fullName.trim().charAt(0).toUpperCase();
      }
    }
  } catch {
    // ignore invalid JSON
  }

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.06)] border-b border-border-subtle/60">
      <div className="h-16 px-margin max-w-2xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-space-xs min-w-0">
          {variant === 'stack' && (
            <button
              type="button"
              aria-label={t.common.back}
              onClick={handleBack}
              className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-on-surface hover:text-primary hover:bg-surface-container-low transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
            </button>
          )}
          <img
            src="/pwa-192x192.png"
            alt="WildRoute Logo"
            className="h-8 w-8 object-cover rounded-lg shadow-xs shrink-0 bg-surface-container-lowest"
          />
          <h1 className="font-headline text-headline-sm uppercase tracking-tight text-on-surface ml-1 truncate">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <LanguageSwitcher compact />
          {rightAction ? (
            rightAction
          ) : (
            <button
              type="button"
              aria-label="Open Profile"
              onClick={() => navigate('/profile')}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors"
            >
              {profileImg ? (
                <img
                  src={profileImg}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border border-border"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-md shadow-xs">
                  {initials}
                </div>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
