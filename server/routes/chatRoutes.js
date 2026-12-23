const router = require('express').Router();
const { query } = require('../db/pool');

const SAFETY_DISCLAIMER =
  'Advisory only — not an official warning system. In an emergency, call the Department of Wildlife Conservation (DWC) hotline on 1992.';

// @route   POST /api/chat
// @desc    Proxies traveller safety questions to the FastAPI + ChromaDB + Llama 3 RAG service,
//          with a grounded PostGIS sightings fallback when the local AI service is offline.
router.post('/', async (req, res) => {
  const { message, location, channel = 'pwa' } = req.body || {};

  if (!message || !message.trim()) {
    return res.status(400).json({ message: 'Query message is required.' });
  }

  const aiServiceUrl = process.env.AI_SERVICE_URL;

  // 1. Primary path: Forward to Python FastAPI AI Brain (Intent/Entity + ChromaDB RAG + Ollama Llama 3)
  if (aiServiceUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);

      const aiRes = await fetch(`${aiServiceUrl.replace(/\/$/, '')}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.AI_SERVICE_API_KEY
            ? { 'X-API-Key': process.env.AI_SERVICE_API_KEY }
            : {}),
        },
        body: JSON.stringify({ message: message.trim(), location, channel }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (aiRes.ok) {
        const data = await aiRes.json();
        return res.json({
          ...data,
          disclaimer: data.disclaimer || SAFETY_DISCLAIMER,
        });
      }
    } catch (err) {
      console.warn('⚠️  AI Service unreachable, using PostGIS grounded fallback:', err.message);
    }
  }

  // 2. Grounded PostGIS fallback (queries verified non-expired sightings from PostgreSQL)
  try {
    const activeRes = await query(
      `SELECT id, area_name, description, behaviour, herd_size, created_at
       FROM sightings
       WHERE status = 'verified' AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 5`
    );

    const active = activeRes.rows;
    const q = message.toLowerCase();

    let answer;
    if (q.includes('hotline') || q.includes('emergency') || q.includes('1992') || q.includes('ranger')) {
      answer =
        'For immediate wildlife emergencies in Sri Lanka, call the Department of Wildlife Conservation (DWC) 24/7 hotline on 1992. Keep at least 50m distance from elephants, remain inside your vehicle, dim high beams, and do not sound your horn.';
    } else if (active.length > 0) {
      const summaries = active
        .map(
          (s) =>
            `${s.area_name || 'Reported corridor'} (${s.behaviour}, herd size ~${s.herd_size}): ${s.description}`
        )
        .join(' | ');
      answer = `There are currently ${active.length} verified active elephant sighting(s) within the last 4 hours: ${summaries}. Keep speed under 30 km/h, avoid dusk/night travel where possible, and never stop to feed roadside elephants.`;
    } else {
      answer =
        'No verified elephant sightings have been reported in the last 4 hours. However, roads near Habarana, Minneriya, Kaudulla, Sigiriya, and Buttala-Kataragama remain active elephant corridors—especially between 5:30 PM and 9:00 PM. Drive below 30 km/h, use dipped headlights, and stay inside your vehicle.';
    }

    return res.json({
      answer,
      mode: 'postgis_fallback',
      verifiedSightingsCount: active.length,
      sources: active.map((s) => ({
        type: 'verified_sighting',
        id: s.id,
        area: s.area_name || 'Verified Sighting',
        timestamp: s.created_at,
      })),
      disclaimer: SAFETY_DISCLAIMER,
    });
  } catch (err) {
    console.error('Chat Fallback Error:', err);
    return res.json({
      answer:
        'Live database telemetry is temporarily unavailable. Exercise dusk-to-dawn caution in Sri Lankan elephant corridors: keep speed under 30 km/h, maintain 50m+ distance, dim headlights, and never feed roadside elephants.',
      mode: 'static_safety_fallback',
      verifiedSightingsCount: 0,
      sources: [],
      disclaimer: SAFETY_DISCLAIMER,
    });
  }
});

module.exports = router;
