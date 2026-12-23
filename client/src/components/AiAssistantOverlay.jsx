import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config/api';

const QUICK_PROMPTS = [
  'Is it safe near Minneriya tonight?',
  'Elephant safety rules',
  'Ranger hotline 1992',
];

const SAFETY_DISCLAIMER =
  'Advisory only — not an official warning system. In an emergency, call the Department of Wildlife Conservation (DWC) hotline on 1992.';

export default function AiAssistantOverlay({
  hasBottomNav = false,
  activeAlertCount = 0,
  corridorName = 'Wildlife Corridor Network',
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const msgCounterRef = useRef(1);

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'ai',
      time: 'Just now',
      text: "Ayubowan! I'm WildRoute AI Assist. Ask me about recent verified elephant sightings, dusk-to-dawn route safety (e.g., Habarana–Minneriya), or emergency protocols.",
      disclaimer: SAFETY_DISCLAIMER,
    },
  ]);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const generateOfflineFallback = (query) => {
    const q = query.toLowerCase();
    if (q.includes('route') || q.includes('detour') || q.includes('safe')) {
      return {
        structured: true,
        title: activeAlertCount > 0 ? 'Corridor Status: Caution' : 'Corridor Status: Clear',
        badge: activeAlertCount > 0 ? `${activeAlertCount} Active` : 'Clear',
        isDanger: activeAlertCount > 0,
        summary:
          activeAlertCount > 0
            ? `${activeAlertCount} active sighting(s) reported nearby. Keep speed under 30 km/h or engage hands-free Drive Mode for live proximity radar.`
            : 'No verified elephant crossings reported in your immediate vicinity. Standard dusk-to-dawn corridor caution still applies.',
        protocol: [
          'Keep speed under 30 km/h and remain inside your vehicle.',
          'Dim high beams and avoid using the horn near wildlife.',
        ],
        disclaimer: SAFETY_DISCLAIMER,
      };
    }
    if (q.includes('hotline') || q.includes('emergency') || q.includes('ranger') || q.includes('1992')) {
      return {
        text: 'Department of Wildlife Conservation Rapid Response Desk: 1992 (24/7 Toll-Free). You can also log an instant pin using the Report Sighting button.',
        disclaimer: SAFETY_DISCLAIMER,
      };
    }
    if (q.includes('rule') || q.includes('safety') || q.includes('elephant')) {
      return {
        text: 'Maintain at least 50m distance from elephants, turn off flash photography, dim headlights to low beam, keep your engine idling quietly, never feed roadside elephants, and never block a herd with calves.',
        disclaimer: SAFETY_DISCLAIMER,
      };
    }
    return {
      text:
        activeAlertCount > 0
          ? `Live corridor telemetry shows ${activeAlertCount} active alert(s) along ${corridorName}. Proceed with caution under 30 km/h or switch to Drive Mode.`
          : `Monitoring ${corridorName}. Stay alert during peak dusk hours (5:30 PM – 9:00 PM) and report any roadside movement immediately.`,
      disclaimer: SAFETY_DISCLAIMER,
    };
  };

  const handleSend = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isSending) return;

    const nextId = msgCounterRef.current;
    msgCounterRef.current += 2;

    const userMsg = {
      id: `u-${nextId}`,
      role: 'user',
      time: 'Just now',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, channel: 'pwa' }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const aiMsg = {
        id: `a-${nextId + 1}`,
        role: 'ai',
        time: data.mode === 'rag' ? 'RAG Verified' : 'Verified DB',
        text: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
        disclaimer: data.disclaimer || SAFETY_DISCLAIMER,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const fallback = generateOfflineFallback(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${nextId + 1}`,
          role: 'ai',
          time: 'Offline guide',
          ...fallback,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {/* Floating AI Assistant FAB */}
      <button
        type="button"
        aria-label="Open WildRoute AI Assistant"
        onClick={() => setOpen(true)}
        className={`fixed ${
          hasBottomNav ? 'bottom-24' : 'bottom-6'
        } right-4 z-[900] w-12 h-12 rounded-full bg-primary hover:bg-primary-hover text-on-primary shadow-xl flex items-center justify-center active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          smart_toy
        </span>
        <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-tertiary-container border-2 border-surface"></span>
      </button>

      {/* AI Assistant Overlay Sheet (Stitch Screen 19) */}
      {open && (
        <div
          role="dialog"
          aria-label="WildRoute AI Assistant"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-[1200] bg-neutral/40 backdrop-blur-[2px] flex flex-col justify-end sm:justify-center items-center p-3"
        >
          <div className="w-full max-w-lg max-h-[82vh] flex flex-col rounded-2xl bg-surface/95 backdrop-blur-xl border border-border shadow-2xl overflow-hidden">
            {/* Overlay Header */}
            <div className="bg-primary text-on-primary px-space-md py-space-sm flex items-center justify-between gap-space-sm shrink-0">
              <div className="flex items-center gap-space-sm min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-surface-container-lowest/15 flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-on-primary text-[22px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    smart_toy
                  </span>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-tertiary-container border-2 border-primary"></span>
                </div>
                <div className="flex flex-col min-w-0">
                  <h2 className="font-headline text-title-lg text-on-primary leading-tight truncate">
                    WildRoute AI Assistant
                  </h2>
                  <span className="font-label text-label-sm text-primary-fixed truncate">
                    Corridor Safety • Live Guidance
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close AI Assistant"
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 text-on-primary flex items-center justify-center transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Live Corridor Context Strip */}
            <div className="bg-tertiary-container/60 border-b border-border-subtle px-space-md py-space-xs flex items-center justify-between gap-space-sm shrink-0">
              <div className="flex items-center gap-space-xs min-w-0">
                <span
                  className="material-symbols-outlined text-tertiary text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  location_on
                </span>
                <span className="font-label text-label-sm text-on-tertiary-container truncate">
                  {corridorName} • {activeAlertCount > 0 ? `${activeAlertCount} Active Alert${activeAlertCount > 1 ? 's' : ''}` : 'Monitoring Live'}
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                  activeAlertCount > 0
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                {activeAlertCount > 0 ? 'High Risk' : 'Clear'}
              </span>
            </div>

            {/* Chat Messages Thread */}
            <div className="flex-1 overflow-y-auto px-space-md py-space-md flex flex-col gap-space-md bg-transparent min-h-[240px]">
              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex items-start justify-end gap-space-sm">
                    <div className="flex flex-col items-end gap-space-xs max-w-[82%]">
                      <div className="bg-primary text-on-primary rounded-xl rounded-tr-sm px-space-md py-space-sm shadow-sm">
                        <p className="font-body text-body-md text-on-primary">{msg.text}</p>
                      </div>
                      <span className="font-label text-label-sm text-on-surface-variant">You • {msg.time}</span>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-space-sm">
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-0.5">
                      <span
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        smart_toy
                      </span>
                    </div>
                    <div className="flex flex-col gap-space-xs max-w-[85%]">
                      {msg.structured ? (
                        <div className="bg-surface-container-low border border-border-subtle rounded-xl rounded-tl-sm p-space-md shadow-sm flex flex-col gap-space-sm">
                          <div className="flex items-center justify-between gap-space-xs">
                            <span className="font-title text-title-md text-on-surface">{msg.title}</span>
                            <span
                              className={`px-2 py-0.5 rounded font-label text-label-sm uppercase ${
                                msg.isDanger
                                  ? 'bg-error-container text-on-error-container'
                                  : 'bg-secondary-container text-on-secondary-container'
                              }`}
                            >
                              {msg.badge}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant">{msg.summary}</p>
                          <div className="bg-surface-container rounded-lg p-space-sm flex flex-col gap-1">
                            <span className="font-label text-label-sm text-primary uppercase">Safety Protocol</span>
                            {msg.protocol.map((line, i) => (
                              <p key={i} className="font-body text-body-sm text-on-surface">
                                • {line}
                              </p>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-space-xs pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                navigate('/drive');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-sm shadow-sm active:scale-95 transition-transform"
                            >
                              <span className="material-symbols-outlined text-[14px]">directions_car</span>
                              <span>Start Drive Mode</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                navigate('/alerts');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-label text-label-sm active:scale-95 transition-transform"
                            >
                              <span className="material-symbols-outlined text-[14px]">notifications_active</span>
                              <span>View Alerts</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-surface-container-low border border-border-subtle rounded-xl rounded-tl-sm px-space-md py-space-sm shadow-sm flex flex-col gap-1.5">
                          <p className="font-body text-body-md text-on-surface">{msg.text}</p>
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1 border-t border-border-subtle">
                              {msg.sources.map((src, idx) => (
                                <span
                                  key={src.id || idx}
                                  className="px-2 py-0.5 rounded bg-surface-container text-primary font-label text-[10px]"
                                >
                                  Source: {src.area || src.title || src.type}
                                </span>
                              ))}
                            </div>
                          )}
                          {msg.disclaimer && (
                            <p className="font-label text-[10px] text-on-surface-variant/85 pt-1 border-t border-border-subtle">
                              {msg.disclaimer}
                            </p>
                          )}
                        </div>
                      )}
                      <span className="font-label text-label-sm text-on-surface-variant">
                        WildRoute AI • {msg.time}
                      </span>
                    </div>
                  </div>
                )
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-space-md py-space-xs bg-surface-container-low border-t border-border-subtle flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-border text-on-surface font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-space-sm bg-surface-container border-t border-border flex items-center gap-space-xs shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about corridors, routes, or safety..."
                className="flex-1 h-11 px-space-md rounded-full bg-surface-container-lowest border border-border text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-11 h-11 rounded-full bg-primary hover:bg-primary-hover text-on-primary flex items-center justify-center shadow-md active:scale-95 transition-all shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
