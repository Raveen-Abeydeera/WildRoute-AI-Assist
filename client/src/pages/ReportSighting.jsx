import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import TopHeader from '../components/TopHeader';
import AiAssistantOverlay from '../components/AiAssistantOverlay';
import { isDemoSession } from '../data/demoData';
import 'leaflet/dist/leaflet.css';

const HERD_TYPES = ['Single Elephant', 'Tusker', 'Herd with Calves'];

const RISK_OPTIONS = [
  {
    id: 'Calm',
    level: 'low',
    icon: 'eco',
    title: 'Calm / Roadside',
    desc: 'Foraging near forest edge, traffic clear',
    iconBg: 'bg-secondary-container text-on-secondary-container',
    activeCard: 'bg-secondary-container text-on-secondary-container shadow-md',
  },
  {
    id: 'Moving',
    level: 'moderate',
    icon: 'directions_walk',
    title: 'Crossing Road',
    desc: 'Active movement across corridor highway',
    iconBg: 'bg-primary-container/15 text-primary',
    activeCard: 'bg-primary-container text-on-primary-container shadow-md',
  },
  {
    id: 'Aggressive',
    level: 'critical',
    icon: 'emergency_home',
    title: 'Blocking Traffic / Aggressive',
    desc: 'Immediate hazard, alert nearby drivers',
    iconBg: 'bg-error-container text-on-error-container',
    activeCard: 'bg-error-container text-on-error-container shadow-md',
  },
];

const QUICK_NOTES = ['Moving East', 'Low Visibility', 'Near Waterhole'];

function MiniMapRecenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 14);
    }
  }, [lat, lng, map]);
  return null;
}

export default function ReportSighting() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const [count, setCount] = useState(3);
  const [herdType, setHerdType] = useState('Herd with Calves');
  const [behavior, setBehavior] = useState('Moving');
  const [notes, setNotes] = useState('');

  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState('');
  const [preview, setPreview] = useState(null);

  const [location, setLocation] = useState({
    lat: null,
    lng: null,
    accuracy: null,
    status: 'Locating GPS...',
  });
  const [currentTime, setCurrentTime] = useState('');

  const fetchGPS = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocation((prev) => ({ ...prev, status: 'GPS not supported' }));
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocation({
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          accuracy: Math.round(p.coords.accuracy || 5),
          status: `${p.coords.latitude.toFixed(4)}° N, ${p.coords.longitude.toFixed(4)}° E`,
        });
        setLocating(false);
      },
      (err) => {
        console.error(err);
        setLocation((prev) => ({ ...prev, status: 'Location denied / unavailable' }));
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    fetchGPS();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImageName(file.name);
      setPreview(URL.createObjectURL(file));
    }
  };

  const appendNote = (tag) => {
    setNotes((prev) => (prev.trim() ? `${prev.trim()}, ${tag}` : tag));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isDemoSession()) {
      navigate('/success', {
        state: {
          locationStatus: location.lat ? location.status : '6.5518° N, 81.3012° E (Demo GPS)',
          count,
          herdType,
          behavior,
          timestamp: currentTime || 'Just now',
        },
      });
      return;
    }

    if (!location.lat || !location.lng) {
      setError('Please allow GPS access or tap "Use Current GPS" before submitting.');
      return;
    }

    const userString = localStorage.getItem('user');
    if (!userString) {
      setError('You must be logged in to report a sighting.');
      return;
    }
    const user = JSON.parse(userString);

    setLoading(true);

    const noteContent = notes.trim() || `${herdType} spotted along corridor`;
    const combinedDescription = `Count: ${count} (${herdType}) | Behavior: ${behavior} | Notes: ${noteContent}`;

    const uploadData = new FormData();
    uploadData.append('userId', user.id || user._id);
    uploadData.append('latitude', location.lat);
    uploadData.append('longitude', location.lng);
    uploadData.append('description', combinedDescription);

    if (image) {
      uploadData.append('image', image);
    }

    try {
      const response = await fetch(`${API_URL}/api/sightings`, {
        method: 'POST',
        body: uploadData,
      });

      if (response.ok) {
        navigate('/success', {
          state: {
            locationStatus: location.status,
            count,
            herdType,
            behavior,
            timestamp: currentTime || 'Just now',
          },
        });
      } else {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setError(data.message || 'Failed to submit report.');
        } else {
          setError('Server error while submitting sighting. Please try again.');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface font-body flex flex-col">
      <TopHeader title={t.headers.reportSighting} variant="stack" />

      <main className="flex flex-col relative w-full pt-16 pb-safe bg-surface flex-1">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col w-full max-w-2xl mx-auto px-margin py-space-md gap-space-lg"
        >
          {/* Progress & Context Strip */}
          <div className="flex items-center justify-between bg-surface-container rounded-2xl px-space-md py-space-sm shadow-sm border border-border-subtle/60">
            <div className="flex items-center gap-space-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {t.report.liveReport}
              </span>
            </div>
            <span className="font-mono text-label-sm uppercase text-on-secondary-container bg-secondary-container px-space-sm py-space-xs rounded-lg">
              {currentTime || 'LIVE'}
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-error-container text-on-error-container px-space-md py-space-sm font-label text-label-md flex items-center gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          {/* 1) Interactive Mini-Map Location Picker */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm uppercase text-on-surface flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  location_on
                </span>
                {t.report.step1}
              </h2>
              <span className="font-mono text-label-sm text-secondary">
                {location.accuracy ? `GPS ±${location.accuracy}m` : 'Acquiring GPS'}
              </span>
            </div>

            <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-surface-container shadow-md border border-border-subtle">
              <MapContainer
                center={location.lat ? [location.lat, location.lng] : [7.8731, 80.7718]}
                zoom={location.lat ? 14 : 7}
                className="w-full h-full z-0"
                zoomControl={false}
                scrollWheelZoom={false}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {location.lat && (
                  <>
                    <MiniMapRecenter lat={location.lat} lng={location.lng} />
                    <Marker position={[location.lat, location.lng]} />
                  </>
                )}
              </MapContainer>

              {/* Floating Address Readout & GPS Button */}
              <div className="absolute bottom-space-sm inset-x-space-sm z-[450] flex items-center justify-between gap-space-sm bg-surface/95 backdrop-blur-md rounded-xl p-space-sm shadow-lg border border-border-subtle/70">
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    {t.report.pinnedCoords}
                  </span>
                  <span className="font-mono text-body-sm text-on-surface truncate">
                    {location.status}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fetchGPS}
                  className="shrink-0 h-10 px-space-md rounded-lg bg-primary text-on-primary font-label text-label-md uppercase flex items-center gap-space-xs shadow-sm active:scale-95 transition-transform"
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      locating ? 'animate-spin' : ''
                    }`}
                  >
                    {locating ? 'sync' : 'my_location'}
                  </span>
                  <span>{locating ? t.report.locating : t.report.useGps}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2) Photo Upload / Camera Capture Card */}
          <section className="flex flex-col gap-space-sm">
            <h2 className="font-headline text-headline-sm uppercase text-on-surface flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">
                photo_camera
              </span>
              {t.report.step2}
            </h2>
            <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60">
              <div className="flex items-center gap-space-md">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-surface-container-high flex items-center justify-center">
                  {preview ? (
                    <>
                      <img src={preview} alt="Evidence preview" className="w-full h-full object-cover" />
                      <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-[14px]">check</span>
                      </div>
                    </>
                  ) : (
                    <span className="material-symbols-outlined text-3xl text-on-surface-variant">
                      image
                    </span>
                  )}
                </div>
                <div className="flex flex-col flex-1 min-w-0 gap-space-xs">
                  <span className="font-title text-title-md text-on-surface truncate">
                    {imageName || t.report.optionalPhoto}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {t.report.photoHint}
                  </span>
                </div>
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageChange}
                className="hidden"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-space-sm">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label text-label-lg flex items-center justify-center gap-space-sm active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    add_a_photo
                  </span>
                  <span>{t.report.takePhoto}</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label text-label-lg flex items-center justify-center gap-space-sm active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    upload_file
                  </span>
                  <span>{t.report.upload}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 3) Elephant Count Stepper & Herd Type Selector */}
          <section className="flex flex-col gap-space-sm">
            <h2 className="font-headline text-headline-sm uppercase text-on-surface flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">groups</span>
              {t.report.step3}
            </h2>
            <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60">
              <div className="flex items-center justify-between bg-surface-container-low rounded-xl p-space-sm">
                <div className="flex flex-col pl-space-sm">
                  <span className="font-title text-title-md text-on-surface">{t.report.elephantCount}</span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {t.report.estimatedIndividuals}
                  </span>
                </div>
                <div className="flex items-center gap-space-md">
                  <button
                    type="button"
                    aria-label="Decrease count"
                    onClick={() => setCount((c) => Math.max(1, c - 1))}
                    className="w-12 h-12 rounded-full bg-surface-container-highest text-on-surface flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <span className="material-symbols-outlined">remove</span>
                  </button>
                  <span className="font-display text-display-lg-mobile text-primary w-10 text-center tabular-nums">
                    {count}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase count"
                    onClick={() => setCount((c) => Math.min(30, c + 1))}
                    className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center active:scale-90 transition-transform shadow-sm"
                  >
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  {t.report.herdComposition}
                </span>
                <div className="flex flex-wrap gap-space-sm">
                  {HERD_TYPES.map((type) => {
                    const active = herdType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setHerdType(type)}
                        className={`px-space-md py-space-sm rounded-full font-label text-label-lg transition-colors ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4) Behavior / Risk Level Selector */}
          <section className="flex flex-col gap-space-sm">
            <h2 className="font-headline text-headline-sm uppercase text-on-surface flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">warning</span>
              {t.report.step4}
            </h2>
            <div className="flex flex-col gap-space-sm">
              {RISK_OPTIONS.map((opt) => {
                const active = behavior === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBehavior(opt.id)}
                    className={`w-full p-space-md rounded-2xl flex items-center justify-between text-left transition-all border ${
                      active
                        ? `${opt.activeCard} border-transparent`
                        : 'bg-surface-container text-on-surface border-border-subtle/60 hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center gap-space-md">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-white/20 text-current' : opt.iconBg
                        }`}
                      >
                        <span className="material-symbols-outlined">{opt.icon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-title text-title-md">{opt.title}</span>
                        <span
                          className={`font-body text-body-sm ${
                            active ? 'opacity-90' : 'text-on-surface-variant'
                          }`}
                        >
                          {opt.desc}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined ${active ? '' : 'text-outline'}`}
                      style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      {active ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5) Optional Notes & Submit Report */}
          <section className="flex flex-col gap-space-sm pb-space-lg">
            <h2 className="font-headline text-headline-sm uppercase text-on-surface flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">edit_note</span>
              {t.report.step5}
            </h2>
            <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-sm shadow-sm border border-border-subtle/60">
              <textarea
                rows="3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.report.notesPlaceholder}
                className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline rounded-xl p-space-md font-body text-body-md border border-border-subtle focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex flex-wrap gap-space-xs">
                {QUICK_NOTES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => appendNote(tag)}
                    className="px-space-sm py-space-xs rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface-variant font-label text-label-sm transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || (!location.lat && !isDemoSession())}
              className="w-full h-14 mt-space-sm rounded-2xl bg-secondary-container hover:bg-primary text-secondary-fixed font-label text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-lg active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  <span>{t.report.submitting}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined">send</span>
                  <span>{t.report.submitBtn}</span>
                </>
              )}
            </button>
          </section>
        </form>
      </main>

      <AiAssistantOverlay hasBottomNav={false} />
    </div>
  );
}
