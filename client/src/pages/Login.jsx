import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { DEMO_TOKEN, DEMO_USERS } from '../data/demoData';
import { API_URL } from '../config/api';

const TRANSLATIONS = {
  en: {
    label: 'English',
    fullLabel: 'English',
    welcome: 'Welcome Back',
    subtitle: 'Sign in to navigate wildlife corridors safely',
    selectRole: 'Select Role',
    commuter: 'Commuter',
    ranger: 'Wildlife Ranger',
    commuterHint: 'Live corridor alerts & safe route guidance',
    rangerHint: 'Field sighting logs & corridor risk analytics',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    forgotPassword: 'Forgot Password?',
    loginBtn: 'Log In',
    signingIn: 'Signing In...',
    noAccount: "Don't have an account?",
    signUp: 'Sign Up',
  },
  si: {
    label: 'සිංහල',
    fullLabel: 'සිංහල (Sinhala)',
    welcome: 'නැවත සාදරයෙන් පිළිගනිමු',
    subtitle: 'වනජීවී මාර්ග හරහා ආරක්ෂිතව ගමන් කිරීමට පිවිසෙන්න',
    selectRole: 'භූමිකාව තෝරන්න',
    commuter: 'මගියා',
    ranger: 'වනජීවී නිලධාරී',
    commuterHint: 'සජීවී වනජීවී අනතුරු ඇඟවීම් සහ ආරක්ෂිත මාර්ග උපදෙස්',
    rangerHint: 'ක්ෂේත්‍ර වාර්තා සහ අවදානම් කලාප විශ්ලේෂණ',
    emailLabel: 'විද්‍යුත් තැපෑල',
    passwordLabel: 'මුරපදය',
    forgotPassword: 'මුරපදය අමතකද?',
    loginBtn: 'පිවිසෙන්න',
    signingIn: 'පිවිසෙමින්...',
    noAccount: 'ගිණුමක් නැද්ද?',
    signUp: 'ලියාපදිංචි වන්න',
  },
  ta: {
    label: 'தமிழ்',
    fullLabel: 'தமிழ் (Tamil)',
    welcome: 'மீண்டும் வருக',
    subtitle: 'வனவிலங்கு வழித்தடங்களில் பாதுகாப்பாக பயணிக்க உள்நுழையவும்',
    selectRole: 'பங்கைத் தேர்ந்தெடுக்கவும்',
    commuter: 'பயணி',
    ranger: 'வனவிலங்கு அதிகாரி',
    commuterHint: 'நேரடி எச்சரிக்கைகள் & பாதுகாப்பான பாதை வழிகாட்டல்',
    rangerHint: 'களப் பதிவுகள் & வழித்தட ஆபத்து பகுப்பாய்வு',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    passwordLabel: 'கடவுச்சொல்',
    forgotPassword: 'கடவுச்சொல் மறந்ததா?',
    loginBtn: 'உள்நுழைய',
    signingIn: 'உள்நுழைகிறது...',
    noAccount: 'கணக்கு இல்லையா?',
    signUp: 'பதிவு செய்க',
  },
};

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isRangerLogin, setIsRangerLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const [lang, setLang] = useState('en');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const enterDemoMode = (roleKey) => {
    const demoUser = DEMO_USERS[roleKey];
    localStorage.setItem('token', DEMO_TOKEN);
    localStorage.setItem('user', JSON.stringify(demoUser));
    navigate(roleKey === 'ranger' ? '/ranger-dashboard' : '/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoNotice('');

    const emailNormalized = formData.email.trim().toLowerCase();

    // Offline Demo Preview Mode
    if (emailNormalized === 'demo@wildroute.org' && formData.password === 'demo123') {
      enterDemoMode('commuter');
      return;
    }
    if (emailNormalized === 'ranger@slwildlife.lk' && formData.password === 'ranger123') {
      enterDemoMode('ranger');
      return;
    }

    if (isRangerLogin && !formData.email.endsWith('@slwildlife.lk')) {
      setError('Ranger login requires an official @slwildlife.lk email address.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, formData);
      const data = res.data;

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'ranger') {
        navigate('/ranger-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-surface text-on-surface font-body pt-safe pb-safe flex flex-col">
      <div className="flex flex-col w-full max-w-md mx-auto px-margin py-space-lg gap-space-lg flex-1 justify-center">
        {/* Language Selector Top Bar */}
        <div className="relative flex items-center justify-end w-full" ref={langRef}>
          <button
            type="button"
            aria-expanded={langMenuOpen}
            aria-haspopup="listbox"
            aria-label="Change language"
            onClick={() => setLangMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-border text-on-surface font-label text-label-md shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-primary text-[18px]">language</span>
            <span>{t.label}</span>
            <span className="material-symbols-outlined text-on-surface-variant text-[16px]">
              expand_more
            </span>
          </button>

          {langMenuOpen && (
            <div
              role="listbox"
              className="absolute right-0 top-11 z-30 w-44 rounded-xl bg-surface-container-lowest border border-border shadow-xl p-1.5 flex flex-col gap-1"
            >
              {Object.entries(TRANSLATIONS).map(([code, dict]) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-label text-label-md text-left transition-colors ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span>{dict.fullLabel}</span>
                    {active && <span className="material-symbols-outlined text-[16px]">check</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Brand Logo & Heading */}
        <div className="flex flex-col items-center text-center gap-space-sm">
          <div className="relative w-20 h-20 rounded-xl bg-surface-container-high shadow-md flex items-center justify-center overflow-hidden p-space-xs">
            <img
              src="/pwa-192x192.png"
              alt="WildRoute Logo"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div className="flex flex-col gap-space-xs mt-space-xs">
            <h1 className="font-headline text-headline-lg text-on-surface tracking-tight">
              {t.welcome}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">{t.subtitle}</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="flex flex-col gap-space-md bg-surface-container rounded-2xl p-space-md shadow-lg border border-border-subtle/70">
          {/* Role Switcher */}
          <div className="flex flex-col gap-space-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
              {t.selectRole}
            </span>
            <div className="grid grid-cols-2 gap-space-xs bg-surface-container-low p-space-xs rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setIsRangerLogin(false);
                  setError('');
                }}
                className={`flex items-center justify-center gap-space-xs py-space-sm px-space-sm rounded-lg font-label text-label-lg transition-all ${
                  !isRangerLogin
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: !isRangerLogin ? "'FILL' 1" : "'FILL' 0" }}
                >
                  directions_car
                </span>
                <span className="truncate">{t.commuter}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRangerLogin(true);
                  setError('');
                }}
                className={`flex items-center justify-center gap-space-xs py-space-sm px-space-sm rounded-lg font-label text-label-lg transition-all ${
                  isRangerLogin
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: isRangerLogin ? "'FILL' 1" : "'FILL' 0" }}
                >
                  forest
                </span>
                <span className="truncate">{t.ranger}</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-secondary flex items-center gap-space-xs mt-space-xs">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              <span>{isRangerLogin ? t.rangerHint : t.commuterHint}</span>
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-error-container text-on-error-container px-space-md py-space-sm font-label text-label-md flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          {infoNotice && (
            <div className="rounded-xl bg-tertiary-container text-on-tertiary-container px-space-md py-space-sm font-body text-body-sm">
              {infoNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <label htmlFor="email" className="font-label text-label-md text-on-surface">
                {t.emailLabel}
              </label>
              <div className="flex items-center gap-space-sm bg-surface-container-lowest rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  mail
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={isRangerLogin ? 'officer@slwildlife.lk' : 'driver@wildroute.org'}
                  className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="font-label text-label-md text-on-surface">
                  {t.passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInfoNotice('Contact WildRoute Support (wildroute.2026@gmail.com) to reset your password.')
                  }
                  className="font-label text-label-md text-primary hover:text-primary-hover transition-colors"
                >
                  {t.forgotPassword}
                </button>
              </div>
              <div className="flex items-center gap-space-sm bg-surface-container-lowest rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                  lock
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-space-xs rounded-xl bg-secondary-container text-on-secondary-container hover:bg-primary hover:text-on-primary font-label text-label-lg shadow-md flex items-center justify-center gap-space-sm transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">
                    progress_activity
                  </span>
                  <span>{t.signingIn}</span>
                </>
              ) : (
                <>
                  <span>{t.loginBtn}</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Offline Demo Preview Login */}
        <div className="flex flex-col gap-space-sm rounded-2xl bg-tertiary-container/45 border border-border p-space-md">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-tertiary-container flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">science</span>
              Temporary UI Preview Login
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-lowest text-primary font-mono text-[10px] font-semibold uppercase">
              Offline Bypass
            </span>
          </div>
          <div className="grid grid-cols-2 gap-space-xs">
            <button
              type="button"
              onClick={() => enterDemoMode('commuter')}
              className="h-10 rounded-xl bg-primary-container hover:bg-primary-hover text-on-primary-container font-label text-label-sm flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">directions_car</span>
              <span>Demo Commuter</span>
            </button>
            <button
              type="button"
              onClick={() => enterDemoMode('ranger')}
              className="h-10 rounded-xl bg-secondary-container hover:bg-primary text-on-secondary-container font-label text-label-sm flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">shield_person</span>
              <span>Demo Ranger</span>
            </button>
          </div>
          <p className="font-mono text-[11px] text-on-surface-variant text-center">
            demo@wildroute.org / demo123 • ranger@slwildlife.lk / ranger123
          </p>
        </div>

        {/* Footer Link */}
        <div className="flex items-center justify-center gap-space-xs py-space-sm">
          <span className="font-body text-body-md text-on-surface-variant">{t.noAccount}</span>
          <Link
            to="/signup"
            className="font-label text-label-lg text-primary hover:text-primary-hover transition-colors"
          >
            {t.signUp}
          </Link>
        </div>
      </div>
    </main>
  );
}
