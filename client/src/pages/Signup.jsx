import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config/api';

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState('driver'); // 'driver' | 'ranger'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsErrorFlash, setTermsErrorFlash] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!acceptedTerms) {
      setTermsErrorFlash(true);
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      setTimeout(() => setTermsErrorFlash(false), 800);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match. Please try again.');
    }

    if (role === 'ranger' && !formData.email.endsWith('@slwildlife.lk')) {
      return setError('Wildlife Ranger accounts require an official @slwildlife.lk email.');
    }

    setLoading(true);

    try {
      const submitData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      };

      await axios.post(`${API_URL}/api/auth/register`, submitData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-surface text-on-surface font-body pt-safe pb-safe flex flex-col">
      <div className="flex flex-col w-full max-w-md mx-auto px-margin py-space-md pb-space-xl gap-space-md">
        {/* Clean Header with Back Arrow & Title */}
        <header className="flex items-center justify-between py-space-sm">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-surface-container text-on-surface shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface tracking-wide uppercase">
            Create Account
          </h1>
          <div className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              route
            </span>
          </div>
        </header>

        {/* Welcoming Corridor Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-surface-container p-space-md shadow-md border border-border-subtle/60">
          <div className="bg-gradient-to-br from-primary/10 via-transparent to-secondary-container/20 absolute inset-0 pointer-events-none" />
          <div className="relative flex items-center gap-space-md">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-secondary-fixed shadow-sm">
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                forest
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-title text-title-md text-on-surface">Join the WildRoute Network</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                Protect wildlife corridors with real-time alerts and community sightings.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-error-container text-on-error-container px-space-md py-space-sm font-label text-label-md flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Sign Up Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          {/* Role Selector Pills */}
          <div className="flex flex-col gap-space-xs">
            <span className="font-label text-label-md text-on-surface-variant uppercase">
              Select Your Role
            </span>
            <div className="grid grid-cols-2 gap-space-sm p-1 rounded-xl bg-surface-container-low border border-border-subtle/70">
              <button
                type="button"
                onClick={() => setRole('driver')}
                className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-lg font-label text-label-md transition-all ${
                  role === 'driver'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-transparent text-on-surface-variant'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: role === 'driver' ? "'FILL' 1" : "'FILL' 0" }}
                >
                  directions_car
                </span>
                <span className="truncate">Driver / Community</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('ranger')}
                className={`flex items-center justify-center gap-1.5 py-3 px-2 rounded-lg font-label text-label-md transition-all ${
                  role === 'ranger'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-transparent text-on-surface-variant'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: role === 'ranger' ? "'FILL' 1" : "'FILL' 0" }}
                >
                  shield_person
                </span>
                <span className="truncate">Wildlife Ranger</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-secondary px-1">
              {role === 'driver'
                ? 'Receive live elephant crossing alerts & report sightings on your route.'
                : 'Access field analytics, patrol heatmaps & verified corridor alerts (@slwildlife.lk).'}
            </p>
          </div>

          {/* Full Name */}
          <div className="flex flex-col gap-space-xs">
            <label
              htmlFor="full-name"
              className="font-label text-label-md text-on-surface-variant uppercase"
            >
              Full Name
            </label>
            <div className="flex items-center gap-space-sm bg-surface-container-low rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                person
              </span>
              <input
                id="full-name"
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Amara Perera"
                className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-space-xs">
            <label
              htmlFor="signup-email"
              className="font-label text-label-md text-on-surface-variant uppercase"
            >
              Email Address
            </label>
            <div className="flex items-center gap-space-sm bg-surface-container-low rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                mail
              </span>
              <input
                id="signup-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder={role === 'ranger' ? 'officer@slwildlife.lk' : 'explorer@wildroute.org'}
                className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="flex flex-col gap-space-xs">
            <label
              htmlFor="signup-phone"
              className="font-label text-label-md text-on-surface-variant uppercase"
            >
              Phone Number
            </label>
            <div className="flex items-center gap-space-sm bg-surface-container-low rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                call
              </span>
              <input
                id="signup-phone"
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => {
                  const filteredValue = e.target.value.replace(/[^0-9+\s]/g, '');
                  setFormData({ ...formData, phone: filteredValue });
                }}
                placeholder="+94 77 123 4567"
                className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-space-xs">
            <label
              htmlFor="signup-password"
              className="font-label text-label-md text-on-surface-variant uppercase"
            >
              Password
            </label>
            <div className="flex items-center gap-space-sm bg-surface-container-low rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                lock
              </span>
              <input
                id="signup-password"
                type={showPw ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Create a strong password"
                className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPw((prev) => !prev)}
                className="text-on-surface-variant hover:text-on-surface p-1"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPw ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-space-xs">
            <label
              htmlFor="confirm-password"
              className="font-label text-label-md text-on-surface-variant uppercase"
            >
              Confirm Password
            </label>
            <div className="flex items-center gap-space-sm bg-surface-container-low rounded-xl px-space-md h-12 border border-border-subtle focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                verified_user
              </span>
              <input
                id="confirm-password"
                type={showConfirmPw ? 'text' : 'password'}
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Re-enter your password"
                className="w-full bg-transparent text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none"
              />
              <button
                type="button"
                aria-label="Toggle confirm password visibility"
                onClick={() => setShowConfirmPw((prev) => !prev)}
                className="text-on-surface-variant hover:text-on-surface p-1"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showConfirmPw ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Terms & Privacy Checkbox */}
          <label className="flex items-start gap-space-sm cursor-pointer select-none py-space-xs">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded flex items-center justify-center transition-colors ${
                termsErrorFlash
                  ? 'bg-error-container text-on-error-container'
                  : acceptedTerms
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-highest text-transparent'
              }`}
            >
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check
              </span>
            </span>
            <span className="font-body text-body-sm text-on-surface-variant leading-relaxed">
              I agree to the{' '}
              <Link
                to="/terms"
                className="text-primary font-label text-label-md underline-offset-2 hover:underline"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                to="/privacy"
                className="text-primary font-label text-label-md underline-offset-2 hover:underline"
              >
                Privacy Policy
              </Link>{' '}
              for wildlife corridor safety.
            </span>
          </label>

          {/* Primary Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-secondary-container hover:bg-primary text-secondary-fixed font-label text-label-lg uppercase tracking-wider shadow-md flex items-center justify-center gap-space-sm active:scale-[0.98] transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined text-[20px] animate-spin">
                  progress_activity
                </span>
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Link Back to Login */}
        <div className="flex items-center justify-center gap-space-xs pt-space-xs">
          <span className="font-body text-body-md text-on-surface-variant">
            Already have an account?
          </span>
          <Link to="/login" className="font-label text-label-lg text-primary hover:underline">
            Log In
          </Link>
        </div>
      </div>
    </main>
  );
}
