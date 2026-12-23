import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../components/TopHeader';
import BottomNav from '../components/BottomNav';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { DEMO_SIGHTINGS, isDemoSession } from '../data/demoData';
import { useLanguage } from '../context/LanguageContext';

export default function Profile() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const savedCount = (() => {
    try {
      return JSON.parse(localStorage.getItem('wildroute_saved_sightings') || '[]').length;
    } catch {
      return 0;
    }
  })();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      let storedUser = null;
      try {
        storedUser = JSON.parse(localStorage.getItem('user'));
      } catch {
        storedUser = null;
      }

      if (!storedUser) {
        navigate('/login');
        return;
      }

      if (isDemoSession()) {
        setProfileData({
          user: storedUser,
          stats: { reportCount: 24, verifiedCount: 18, zonesCount: 6 },
          recentReports: DEMO_SIGHTINGS,
        });
        setLoading(false);
        return;
      }

      const userId = storedUser._id || storedUser.id;
      try {
        const res = await axios.get(`${API_URL}/api/users/${userId}`);
        setProfileData(res.data);
      } catch (err) {
        console.error('Failed to fetch live profile, falling back to local user:', err);
        setProfileData({
          user: storedUser,
          stats: { reportCount: 0, verifiedCount: 0, zonesCount: 3 },
          recentReports: [],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate, API_URL]);

  const handleLogout = () => {
    showToast('Signing out of WildRoute...');
    setTimeout(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userInfo');
      navigate('/login');
    }, 450);
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col">
        <TopHeader title={t.headers.profile} variant="tab" />
        <div className="flex-1 flex flex-col items-center justify-center pt-16 gap-3">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin">
            progress_activity
          </span>
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            {t.profile.loading}
          </span>
        </div>
        <BottomNav />
      </div>
    );
  }

  const user = profileData?.user || {};
  const stats = profileData?.stats || { reportCount: 0, verifiedCount: 0, zonesCount: 0 };
  const recentReports = profileData?.recentReports || [];
  const displayName = user.fullName || user.name || 'WildRoute Explorer';
  const isRanger = user.role === 'ranger';

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.profile} variant="tab" />

      <main className="flex flex-col relative w-full pt-16 pb-24 bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto px-margin py-space-md gap-space-md">
          {/* Profile Identity & Stats Card */}
          <section className="relative overflow-hidden rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 blur-2xl pointer-events-none" />

            <div className="flex items-center gap-space-md relative z-10">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden shadow-md bg-surface-container-high flex items-center justify-center border-2 border-surface">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-headline text-headline-md text-primary">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span
                  className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm border border-surface"
                  title="Verified Contributor"
                >
                  <span
                    className="material-symbols-outlined text-[13px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                </span>
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <h2 className="font-headline text-headline-md text-on-surface uppercase tracking-tight truncate">
                  {displayName}
                </h2>
                <div className="mt-1 inline-flex items-center gap-1.5 self-start px-space-sm py-0.5 rounded-lg bg-surface-container-high text-primary max-w-full">
                  <span
                    className="material-symbols-outlined text-[14px] shrink-0"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    shield_person
                  </span>
                  <span className="font-label text-label-sm uppercase tracking-wider truncate">
                    {isRanger
                      ? t.profile.verifiedRanger
                      : `${t.profile.verifiedContributor} • ${user.points || 0} pts`}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-space-sm mt-space-md bg-surface-container-low/80 rounded-xl p-space-sm border border-border-subtle/50">
              <div className="flex flex-col items-center text-center min-w-0">
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {stats.reportCount ?? 0}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant leading-tight mt-0.5">
                  {t.profile.reportsSubmitted}
                </span>
              </div>
              <div className="flex flex-col items-center text-center min-w-0">
                <span className="font-headline text-headline-md text-secondary tabular-nums">
                  {stats.verifiedCount ?? 0}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant leading-tight mt-0.5">
                  {t.profile.alertsConfirmed}
                </span>
              </div>
              <div className="flex flex-col items-center text-center min-w-0">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {stats.zonesCount ?? savedCount}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant leading-tight mt-0.5">
                  {t.profile.savedZones}
                </span>
              </div>
            </div>
          </section>

          {/* Ranger Dashboard Quick Switch Banner */}
          {isRanger && (
            <button
              type="button"
              onClick={() => navigate('/ranger-dashboard')}
              className="group relative w-full overflow-hidden rounded-2xl bg-secondary-container hover:bg-primary text-on-secondary-container p-space-md shadow-md text-left transition-all active:scale-[0.98]"
            >
              <div className="flex items-center justify-between gap-space-md relative z-10">
                <div className="flex items-center gap-space-md min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-2xl"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      radar
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-secondary-fixed truncate">
                      {t.profile.rangerDashboard}
                    </span>
                    <span className="font-body text-body-sm text-on-secondary-container/90 truncate">
                      {t.profile.rangerSubtitle}
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-secondary-fixed transition-transform group-hover:translate-x-1 shrink-0">
                  arrow_forward
                </span>
              </div>
            </button>
          )}

          {/* Account & Activity List */}
          <section className="flex flex-col gap-space-sm">
            <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider px-space-xs">
              {t.profile.accountActivity}
            </span>
            <div className="flex flex-col rounded-2xl bg-surface-container overflow-hidden shadow-sm border border-border-subtle/60 divide-y divide-border-subtle/50">
              <button
                type="button"
                onClick={() => navigate('/edit-profile')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">person_edit</span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">
                    {t.profile.editProfile}
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/saved')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      bookmark
                    </span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">
                    {t.profile.savedSightings}
                  </span>
                </div>
                <div className="flex items-center gap-space-xs shrink-0">
                  <span className="px-2 py-0.5 rounded-lg bg-surface-container-highest text-primary font-label text-label-sm">
                    {savedCount}
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    chevron_right
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">settings</span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">{t.profile.settings}</span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  chevron_right
                </span>
              </button>
            </div>
          </section>

          {/* My Recent Reports (when available from backend) */}
          {recentReports.length > 0 && (
            <section className="flex flex-col gap-space-sm">
              <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider px-space-xs">
                {t.profile.recentReports}
              </span>
              <div className="flex flex-col gap-space-sm">
                {recentReports.slice(0, 4).map((report) => (
                  <article
                    key={report._id}
                    onClick={() => navigate(`/sighting/${report._id}`)}
                    className="flex items-center gap-space-md bg-surface-container p-space-sm rounded-2xl border border-border-subtle/60 shadow-xs cursor-pointer hover:bg-surface-container-high transition-colors"
                  >
                    <div className="w-14 h-14 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 overflow-hidden">
                      {report.imageUrl ? (
                        <img
                          src={report.imageUrl}
                          alt="Report evidence"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="material-symbols-outlined text-primary">pets</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {report.description?.split('Notes:')[1]?.trim() ||
                            report.description ||
                            'Elephant Sighting'}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded font-label text-label-sm uppercase shrink-0 ${
                            report.status === 'verified'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-tertiary-container text-on-tertiary-container'
                          }`}
                        >
                          {report.status || 'pending'}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant truncate mt-0.5">
                        {t.profile.tapToView}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Information & Legal */}
          <section className="flex flex-col gap-space-sm">
            <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider px-space-xs">
              {t.profile.infoLegal}
            </span>
            <div className="flex flex-col rounded-2xl bg-surface-container overflow-hidden shadow-sm border border-border-subtle/60 divide-y divide-border-subtle/50">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">info</span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">
                    {t.profile.aboutWildRoute}
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">policy</span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">
                    {t.profile.privacyPolicy}
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/terms')}
                className="flex items-center justify-between p-space-md hover:bg-surface-container-high transition-colors text-left"
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">gavel</span>
                  </span>
                  <span className="font-body text-body-lg text-on-surface truncate">
                    {t.profile.termsOfService}
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  chevron_right
                </span>
              </button>
            </div>
          </section>

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[48px] rounded-xl bg-error-container text-on-error-container px-space-md py-space-sm flex items-center justify-center gap-space-sm shadow-sm hover:opacity-95 transition-transform active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span className="font-label text-label-lg uppercase tracking-wider">{t.common.logOut}</span>
          </button>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[1000] bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-full shadow-xl flex items-center gap-2">
          <span className="material-symbols-outlined text-inverse-primary text-[18px]">info</span>
          <span className="font-body text-body-sm whitespace-nowrap">{toast}</span>
        </div>
      )}

      <BottomNav />
      <AiAssistantOverlay hasBottomNav={true} />
    </div>
  );
}
