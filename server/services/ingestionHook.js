const { query } = require('../db/pool');

/**
 * Triggers real-time embedding & ChromaDB ingestion in the Python FastAPI AI service
 * whenever a moderator verifies a community elephant sighting (Proposal Feature F7 / RQ3).
 */
async function triggerRagIngestion(sighting) {
  const aiServiceUrl = process.env.AI_SERVICE_URL;
  if (!aiServiceUrl) {
    return { skipped: true, reason: 'AI_SERVICE_URL not configured' };
  }

  const endpoint = `${aiServiceUrl.replace(/\/$/, '')}/ingest/sighting`;
  const [lng, lat] = sighting.location?.coordinates || [null, null];

  const payload = {
    sighting_id: sighting.id,
    area_name: sighting.areaName || 'Sri Lanka elephant range',
    latitude: lat,
    longitude: lng,
    behaviour: sighting.behaviour || 'crossing',
    herd_size: sighting.herdSize || 1,
    description: sighting.description,
    verified_at: sighting.verifiedAt || new Date().toISOString(),
    expires_at: sighting.expiresAt,
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.AI_SERVICE_API_KEY
          ? { 'X-API-Key': process.env.AI_SERVICE_API_KEY }
          : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.warn(`⚠️  RAG ingestion webhook returned ${response.status}: ${body}`);
      return { ok: false, status: response.status };
    }

    await query(
      'UPDATE sightings SET ingested_to_rag = TRUE, ingested_at = NOW(), updated_at = NOW() WHERE id = $1',
      [sighting.id]
    );

    return { ok: true };
  } catch (err) {
    console.warn('⚠️  RAG ingestion webhook failed (non-blocking):', err.message);
    return { ok: false, error: err.message };
  }
}

module.exports = { triggerRagIngestion };
