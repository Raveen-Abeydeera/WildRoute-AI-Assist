import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-12 h-7 rounded-full transition-colors duration-200 flex items-center px-1 shrink-0 cursor-pointer ${
        checked ? 'bg-primary-container' : 'bg-surface-container-highest'
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full shadow-sm transform transition-transform duration-200 ${
          checked
            ? 'translate-x-5 bg-on-primary-container'
            : 'translate-x-0 bg-on-surface-variant'
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t, languages } = useLanguage();

  const [alarmSound, setAlarmSound] = useState(
    () => localStorage.getItem('wr_alarm_sound') !== 'false'
  );
  const [alertRadius, setAlertRadius] = useState(() =>
    parseInt(localStorage.getItem('wr_alert_radius') || '1500', 10)
  );
  const [pushEnabled, setPushEnabled] = useState(
    () => localStorage.getItem('wr_push_enabled') !== 'false'
  );
  const [vibrationEnabled, setVibrationEnabled] = useState(
    () => localStorage.getItem('wr_vibration') === 'true'
  );
  const [offlineCache, setOfflineCache] = useState(true);
  const [cacheCleared, setCacheCleared] = useState(false);

  const formattedRadius =
    alertRadius < 1000 ? `${alertRadius} m` : `${(alertRadius / 1000).toFixed(1)} km`;

  const handleLogout = () => {
    if (window.confirm(t.settings.signOutConfirm)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userInfo');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.settings} variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin py-space-md pb-space-xl gap-space-lg">
          {/* Corridor Guard Status Card */}
          <div className="bg-surface-container rounded-2xl p-space-md shadow-md border border-border-subtle/60 flex items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-md min-w-0">
              <div className="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 relative">
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  shield_with_heart
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container absolute -top-0.5 -right-0.5 animate-pulse" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-on-surface truncate">
                  {t.settings.guardActive}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant truncate">
                  Offline sectors synced • {formattedRadius} radar
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-surface-container-high text-primary font-label text-label-sm uppercase tracking-wider shrink-0">
              {t.settings.ready}
            </span>
          </div>

          {/* Appearance Section */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-headline text-headline-sm uppercase tracking-wide text-on-surface-variant">
                {t.settings.appearance}
              </h2>
              <span className="font-label text-label-sm text-outline uppercase">{t.settings.display}</span>
            </div>
            <div className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {theme === 'dark' ? 'dark_mode' : 'light_mode'}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">{t.settings.darkMode}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {theme === 'dark' ? t.settings.darkModeDescDark : t.settings.darkModeDescLight}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={theme === 'dark'}
                  onChange={toggleTheme}
                  label="Toggle Dark Mode"
                />
              </div>

              {/* Language Selector */}
              <div className="pt-space-sm border-t border-border-subtle/60 flex flex-col gap-space-sm">
                <div className="flex items-center gap-space-md">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">language</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">{t.settings.languageTitle}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {t.settings.languageDesc}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-space-xs">
                  {languages.map((item) => {
                    const active = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLang(item.code)}
                        className={`h-10 rounded-xl font-label text-label-md transition-all cursor-pointer ${
                          active
                            ? 'bg-primary-container text-on-primary-container shadow-sm font-bold'
                            : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-border-subtle/60'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Safety & Drive Mode Section */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-headline text-headline-sm uppercase tracking-wide text-on-surface-variant">
                {t.settings.safetyDrive}
              </h2>
              <span className="font-label text-label-sm text-primary uppercase">{t.settings.activeRadar}</span>
            </div>

            <div className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-lg">
              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      volume_up
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      {t.settings.alarmSound}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {t.settings.alarmSoundDesc}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={alarmSound}
                  onChange={() => {
                    const next = !alarmSound;
                    setAlarmSound(next);
                    localStorage.setItem('wr_alarm_sound', String(next));
                  }}
                  label="Toggle Proximity Alarm Sound"
                />
              </div>

              {/* Alert Radius Slider */}
              <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col gap-space-sm border border-border-subtle/50">
                <div className="flex items-center justify-between gap-space-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-primary text-[20px]">radar</span>
                    <span className="font-title text-title-md text-on-surface">{t.settings.alertRadius}</span>
                  </div>
                  <span className="font-headline text-headline-md text-primary tabular-nums">
                    {formattedRadius}
                  </span>
                </div>
                <input
                  aria-label="Alert Radius"
                  type="range"
                  min="500"
                  max="5000"
                  step="100"
                  value={alertRadius}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setAlertRadius(val);
                    localStorage.setItem('wr_alert_radius', String(val));
                  }}
                  className="w-full h-2 rounded-full bg-surface-container-highest appearance-none cursor-pointer accent-primary"
                />
                <div className="flex items-center justify-between font-label text-label-sm text-on-surface-variant">
                  <span>500m</span>
                  <span>2.5km</span>
                  <span>5km</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      notifications_active
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      {t.settings.pushNotifications}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {t.settings.pushDesc}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={pushEnabled}
                  onChange={() => {
                    const next = !pushEnabled;
                    setPushEnabled(next);
                    localStorage.setItem('wr_push_enabled', String(next));
                  }}
                  label="Toggle Push Notifications"
                />
              </div>

              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">vibration</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      {t.settings.vibrationAlerts}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {t.settings.vibrationDesc}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={vibrationEnabled}
                  onChange={() => {
                    const next = !vibrationEnabled;
                    setVibrationEnabled(next);
                    localStorage.setItem('wr_vibration', String(next));
                  }}
                  label="Toggle Vibration Alerts"
                />
              </div>
            </div>
          </section>

          {/* Account & App Section */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-headline text-headline-sm uppercase tracking-wide text-on-surface-variant">
                {t.settings.accountApp}
              </h2>
              <span className="font-label text-label-sm text-outline uppercase">{t.settings.system}</span>
            </div>

            <div className="bg-surface-container rounded-2xl p-space-md shadow-sm border border-border-subtle/60 flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      offline_pin
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      {t.settings.offlineCache}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {cacheCleared
                        ? '0 MB stored for dead-zones'
                        : '142 MB stored for dead-zones'}
                    </span>
                  </div>
                </div>
                <ToggleSwitch
                  checked={offlineCache}
                  onChange={() => setOfflineCache((prev) => !prev)}
                  label="Toggle Offline Map Cache"
                />
              </div>

              <button
                type="button"
                onClick={() => setCacheCleared(true)}
                className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-between px-space-md transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-error text-[20px]">
                    delete_sweep
                  </span>
                  <span className="font-label text-label-lg">{t.settings.clearCache}</span>
                </div>
                <span
                  className={`font-label text-label-sm uppercase ${
                    cacheCleared ? 'text-secondary' : 'text-on-surface-variant'
                  }`}
                >
                  {cacheCleared ? t.settings.cleared : '142 MB'}
                </span>
              </button>

              <div className="flex items-center justify-between py-1 px-1">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    verified
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">{t.settings.appVersion}</span>
                </div>
                <span className="font-mono text-label-md text-on-surface bg-surface-container-high px-2.5 py-1 rounded-lg">
                  v2.4.0 PWA
                </span>
              </div>

              <div className="flex flex-col gap-space-xs pt-space-xs border-t border-border-subtle/60">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="flex items-center justify-between p-space-sm rounded-xl hover:bg-surface-container-high transition-colors text-left"
                >
                  <div className="flex items-center gap-space-md">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      info
                    </span>
                    <span className="font-body text-body-md text-on-surface">{t.settings.aboutWildRoute}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                    chevron_right
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="flex items-center justify-between p-space-sm rounded-xl hover:bg-surface-container-high transition-colors text-left"
                >
                  <div className="flex items-center gap-space-md">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      policy
                    </span>
                    <span className="font-body text-body-md text-on-surface">{t.settings.privacyPolicy}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                    chevron_right
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="flex items-center justify-between p-space-sm rounded-xl hover:bg-surface-container-high transition-colors text-left"
                >
                  <div className="flex items-center gap-space-md">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                      gavel
                    </span>
                    <span className="font-body text-body-md text-on-surface">{t.settings.termsOfService}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Sign Out */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-12 rounded-xl bg-error-container text-on-error-container font-label text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span>{t.common.signOut}</span>
          </button>
        </div>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
