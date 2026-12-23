import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config/api';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { isDemoSession } from '../data/demoData';
import { useLanguage } from '../context/LanguageContext';

export default function EditProfile() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    currentPassword: '',
    newPassword: '',
    isEmailVerified: false,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser) {
        setFormData((prev) => ({
          ...prev,
          fullName: storedUser.fullName || storedUser.name || '',
          email: storedUser.email || '',
          phone: storedUser.phone || '',
          address: storedUser.address || '',
          isEmailVerified: storedUser.isEmailVerified || false,
        }));
        if (storedUser.profileImage) {
          setImagePreview(storedUser.profileImage);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleChange = (e) => {
    let value = e.target.value;
    if (e.target.name === 'phone') {
      value = value.replace(/[^0-9+\s]/g, '');
    }
    setFormData((prev) => ({ ...prev, [e.target.name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      showToast('Photo ready to save');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (!storedUser) {
        navigate('/login');
        return;
      }

      if (isDemoSession()) {
        const updatedDemoUser = {
          ...storedUser,
          fullName: formData.fullName || storedUser.fullName,
          email: formData.email || storedUser.email,
          phone: formData.phone || storedUser.phone,
          address: formData.address || storedUser.address,
          profileImage: imagePreview || storedUser.profileImage,
        };
        localStorage.setItem('user', JSON.stringify(updatedDemoUser));
        showToast('Corridor profile updated (Demo)');
        setTimeout(() => navigate('/profile'), 700);
        return;
      }

      const submitData = new FormData();
      if (formData.fullName) submitData.append('fullName', formData.fullName);
      submitData.append('email', formData.email);
      submitData.append('phone', formData.phone);
      submitData.append('address', formData.address);

      if (formData.currentPassword && formData.newPassword) {
        submitData.append('currentPassword', formData.currentPassword);
        submitData.append('newPassword', formData.newPassword);
      }

      if (imageFile) {
        submitData.append('profileImage', imageFile);
      }

      const userId = storedUser._id || storedUser.id;
      const res = await axios.put(`${API_URL}/api/users/${userId}`, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      localStorage.setItem('user', JSON.stringify(res.data));
      showToast('Corridor profile updated');
      setTimeout(() => navigate('/profile'), 700);
    } catch (error) {
      console.error('Update failed', error);
      showToast(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.editProfile} variant="stack" onBack={() => navigate('/profile')} />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <div className="flex flex-col w-full max-w-2xl mx-auto flex-1">
          <div className="px-margin pt-space-lg pb-space-xl flex flex-col gap-space-lg flex-1">
            {/* Centered Avatar Upload Section */}
            <div className="flex flex-col items-center justify-center gap-space-sm">
              <div
                role="button"
                tabIndex={0}
                aria-label="Change profile photo"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className="relative group cursor-pointer"
              >
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary/30 via-secondary/20 to-primary/30 blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative w-28 h-28 rounded-full overflow-hidden bg-surface-container-high shadow-xl flex items-center justify-center border-2 border-surface">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile Avatar"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-5xl text-primary">person</span>
                  )}
                </div>
                <div className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-primary text-on-primary shadow-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    photo_camera
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <div className="flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-container text-secondary-fixed shadow-sm">
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider">
                  {t.editProfile.responderBadge}
                </span>
              </div>
            </div>

            {/* Editable Form Fields */}
            <form id="edit-profile-form" onSubmit={handleSave} className="flex flex-col gap-space-md">
              {/* Full Name */}
              <div className="flex flex-col gap-space-xs">
                <label
                  htmlFor="ep-fullName"
                  className="font-label text-label-md uppercase tracking-wider text-on-surface-variant px-1"
                >
                  {t.editProfile.fullName}
                </label>
                <div className="flex items-center gap-space-sm bg-surface-container rounded-xl px-space-md py-3 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    person
                  </span>
                  <input
                    id="ep-fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent text-on-surface font-body text-body-lg placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Email & Verify */}
              <div className="flex flex-col gap-space-xs">
                <label
                  htmlFor="ep-email"
                  className="font-label text-label-md uppercase tracking-wider text-on-surface-variant px-1"
                >
                  {t.editProfile.email}
                </label>
                <div className="flex items-center gap-space-sm bg-surface-container rounded-xl px-space-md py-2.5 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    mail
                  </span>
                  <input
                    id="ep-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@wildroute.org"
                    className="w-full bg-transparent text-on-surface font-body text-body-lg placeholder:text-outline focus:outline-none"
                  />
                  {!formData.isEmailVerified ? (
                    <button
                      type="button"
                      onClick={() => showToast(`Verification link sent to ${formData.email}`)}
                      className="px-3 py-1 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-sm uppercase shrink-0"
                    >
                      Verify
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-high text-secondary font-label text-label-sm shrink-0">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Verified
                    </span>
                  )}
                </div>
              </div>

              {/* Phone Number */}
              <div className="flex flex-col gap-space-xs">
                <label
                  htmlFor="ep-phone"
                  className="font-label text-label-md uppercase tracking-wider text-on-surface-variant px-1"
                >
                  {t.editProfile.phone}
                </label>
                <div className="flex items-center gap-space-sm bg-surface-container rounded-xl px-space-md py-3 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    call
                  </span>
                  <input
                    id="ep-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+94 77 123 4567"
                    className="w-full bg-transparent text-on-surface font-body text-body-lg placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Home Region / Address */}
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between px-1">
                  <label
                    htmlFor="ep-address"
                    className="font-label text-label-md uppercase tracking-wider text-on-surface-variant"
                  >
                    {t.editProfile.homeRegion}
                  </label>
                  <span className="font-label text-label-sm text-primary">{t.editProfile.activeZone}</span>
                </div>
                <div className="flex items-start gap-space-sm bg-surface-container rounded-xl px-space-md py-3 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span
                    className="material-symbols-outlined text-primary text-[20px] mt-0.5"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    location_on
                  </span>
                  <input
                    id="ep-address"
                    name="address"
                    type="text"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Select your primary corridor or address"
                    className="w-full bg-transparent text-on-surface font-body text-body-lg placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>

              {/* Change Password Section */}
              <div className="flex flex-col gap-space-sm mt-space-xs pt-space-md border-t border-border-subtle">
                <div className="flex items-center justify-between px-1">
                  <span className="font-headline text-title-lg text-on-surface">
                    {t.editProfile.securityPassword}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    {t.editProfile.optional}
                  </span>
                </div>

                <div className="flex items-center gap-space-sm bg-surface-container rounded-xl px-space-md py-3 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    lock
                  </span>
                  <input
                    name="currentPassword"
                    type="password"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder={t.editProfile.currentPassword}
                    className="w-full bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-space-sm bg-surface-container rounded-xl px-space-md py-3 shadow-xs border border-border-subtle/60 focus-within:border-primary focus-within:bg-surface-container-lowest transition-colors">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                    key
                  </span>
                  <input
                    name="newPassword"
                    type="password"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder={t.editProfile.newPassword}
                    className="w-full bg-transparent text-on-surface font-body text-body-md placeholder:text-outline focus:outline-none"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Sticky Bottom Save Button */}
          <div className="sticky bottom-0 inset-x-0 z-30 bg-surface/90 backdrop-blur-xl px-margin py-space-md border-t border-border-subtle/70">
            <button
              type="submit"
              form="edit-profile-form"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-secondary-container hover:bg-primary text-secondary-fixed font-label text-label-lg uppercase tracking-wider shadow-lg flex items-center justify-center gap-space-sm transition-all active:scale-[0.98] disabled:opacity-60"
            >
              <span
                className={`material-symbols-outlined text-[20px] ${loading ? 'animate-spin' : ''}`}
              >
                {loading ? 'sync' : 'check_circle'}
              </span>
              <span>{loading ? t.common.saving : t.editProfile.saveChanges}</span>
            </button>
          </div>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[1000] px-space-md py-space-sm rounded-full bg-inverse-surface text-inverse-on-surface shadow-xl flex items-center gap-space-xs">
          <span
            className="material-symbols-outlined text-inverse-primary text-[18px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            task_alt
          </span>
          <span className="font-label text-label-md whitespace-nowrap">{toast}</span>
        </div>
      )}

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
